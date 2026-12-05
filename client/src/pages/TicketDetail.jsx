import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Edit3,
  Mail,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react';
import { deleteTicket, getAdminTicket, getTicket } from '../api/tickets';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PageLayout from '../components/PageLayout';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import ConfirmDialog from '../components/ConfirmDialog';

const dateTime = (value) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  );
export default function TicketDetail({ admin = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const load = useCallback(
    () =>
      (admin ? getAdminTicket(id) : getTicket(id))
        .then(({ data }) => setTicket(data.data.ticket))
        .catch((failure) => setError(getErrorMessage(failure))),
    [admin, id],
  );
  useEffect(() => {
    load();
  }, [load]);
  async function remove() {
    setBusy(true);
    try {
      await deleteTicket(id);
      toast('Your ticket has been deleted.');
      navigate('/dashboard');
    } catch (failure) {
      toast(getErrorMessage(failure), 'error');
      setConfirm(false);
    } finally {
      setBusy(false);
    }
  }
  const back = admin ? '/admin' : '/dashboard';
  if (error)
    return (
      <PageLayout>
        <div className="error-card" role="alert">
          <h1>Ticket unavailable</h1>
          <p>{error}</p>
          <Link className="button button-secondary" to={back}>
            Back to tickets
          </Link>
        </div>
      </PageLayout>
    );
  if (!ticket)
    return (
      <PageLayout>
        <Spinner fullPage label="Loading ticket details" />
      </PageLayout>
    );
  const owner = typeof ticket.createdBy === 'object' ? ticket.createdBy : null;
  return (
    <PageLayout>
      <div className="detail-page">
        <Link className="back-link" to={back}>
          <ArrowLeft size={16} /> Back to {admin ? 'all tickets' : 'your tickets'}
        </Link>
        <section className="detail-heading">
          <div>
            <span className="eyebrow">Ticket #{ticket._id.slice(-6).toUpperCase()}</span>
            <h1>{ticket.title}</h1>
            <p>Submitted {dateTime(ticket.createdAt)}</p>
          </div>
          <div className="detail-heading-badges">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </section>
        <div className="detail-grid">
          <article className="panel detail-description">
            <div className="panel-heading">
              <div className="panel-icon">
                <Mail size={18} />
              </div>
              <div>
                <h2>Request details</h2>
                <p>What the customer shared with our team</p>
              </div>
            </div>
            <p className="description-text">{ticket.description}</p>
            <div className="detail-actions">
              {!admin && ticket.status === 'Open' && (
                <>
                  <Link className="button button-secondary" to={`/tickets/${ticket._id}/edit`}>
                    <Edit3 size={16} /> Edit ticket
                  </Link>
                  <button className="button button-danger-outline" onClick={() => setConfirm(true)}>
                    <Trash2 size={16} /> Delete
                  </button>
                </>
              )}
            </div>
          </article>
          <aside className="panel detail-sidebar">
            <div className="panel-heading">
              <div className="panel-icon">
                <ShieldCheck size={18} />
              </div>
              <div>
                <h2>Ticket info</h2>
                <p>Current status and ownership</p>
              </div>
            </div>
            <dl className="detail-info">
              <div>
                <dt>
                  <Clock3 size={15} /> Status
                </dt>
                <dd>
                  <StatusBadge status={ticket.status} />
                </dd>
              </div>
              <div>
                <dt>Priority</dt>
                <dd>
                  <PriorityBadge priority={ticket.priority} />
                </dd>
              </div>
              <div>
                <dt>
                  <CalendarDays size={15} /> Created
                </dt>
                <dd>{dateTime(ticket.createdAt)}</dd>
              </div>
              <div>
                <dt>
                  <CalendarDays size={15} /> Last updated
                </dt>
                <dd>{dateTime(ticket.updatedAt)}</dd>
              </div>
              {owner && (
                <div>
                  <dt>
                    <UserRound size={15} /> Submitted by
                  </dt>
                  <dd className="owner-detail">
                    {owner.name}
                    <span>{owner.email}</span>
                  </dd>
                </div>
              )}
              {!owner && !admin && (
                <div>
                  <dt>
                    <UserRound size={15} /> Submitted by
                  </dt>
                  <dd>
                    {user?.name}
                    <span>{user?.email}</span>
                  </dd>
                </div>
              )}
            </dl>
          </aside>
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        title="Delete this ticket?"
        message="This removes your request permanently. This action can’t be undone."
        confirmLabel="Delete ticket"
        busy={busy}
        onConfirm={remove}
        onCancel={() => setConfirm(false)}
      />
    </PageLayout>
  );
}
