import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Ticket } from 'lucide-react';
import { getTickets } from '../api/tickets';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PageLayout from '../components/PageLayout';
import TicketCard from '../components/TicketCard';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import Pagination from '../components/Pagination';

export default function UserDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [status, setStatus] = useState('');
  const [result, setResult] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    setLoading(true);
    getTickets({ status: status || undefined, page, limit: 8, sort: 'createdAt', order: 'desc' })
      .then(({ data }) => {
        if (active) setResult(data.data);
      })
      .catch((error) => {
        if (active) toast(getErrorMessage(error), 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [status, page, toast]);
  function filter(value) {
    setStatus(value);
    setPage(1);
  }
  return (
    <PageLayout>
      <div className="dashboard-page">
        <section className="dashboard-welcome">
          <div>
            <span className="eyebrow">Your support space</span>
            <h1>Good to see you, {user?.name?.split(' ')[0]}.</h1>
            <p>Keep track of the questions and issues you’ve sent our way.</p>
          </div>
          <Link className="button button-primary welcome-action" to="/tickets/new">
            <Plus size={17} /> New ticket
          </Link>
        </section>
        <section className="ticket-section">
          <div className="section-heading">
            <div>
              <h2>Your tickets</h2>
              <p>{result?.pagination?.total || 0} requests submitted</p>
            </div>
            <label className="filter-label">
              Filter by status
              <select
                value={status}
                onChange={(event) => filter(event.target.value)}
                aria-label="Filter tickets by status"
              >
                <option value="">All statuses</option>
                <option>Open</option>
                <option>In Progress</option>
                <option>Resolved</option>
              </select>
            </label>
          </div>
          {loading ? (
            <div className="ticket-list panel">
              <Spinner label="Loading your tickets" />
              <div className="skeleton-row" />
              <div className="skeleton-row" />
            </div>
          ) : result?.tickets?.length ? (
            <div className="ticket-list">
              {result.tickets.map((ticket) => (
                <TicketCard ticket={ticket} key={ticket._id} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Ticket}
              title={status ? 'No tickets match this filter' : 'No tickets yet'}
              message={
                status
                  ? 'Choose another status to see your requests.'
                  : 'Create your first one and our team will take it from there.'
              }
              action={
                !status && (
                  <Link className="button button-primary" to="/tickets/new">
                    <Plus size={17} /> Create your first ticket
                  </Link>
                )
              }
            />
          )}
          <Pagination
            page={page}
            pages={result?.pagination?.pages || 1}
            total={result?.pagination?.total || 0}
            onChange={setPage}
          />
        </section>
        <div className="help-note">
          <span className="help-note-icon">
            <ArrowRight size={16} />
          </span>
          <p>
            Need to add more detail? Open any ticket to update it while its status is{' '}
            <strong>Open</strong>.
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
