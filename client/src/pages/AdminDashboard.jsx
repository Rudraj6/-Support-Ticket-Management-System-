import { useCallback, useEffect, useState } from 'react';
import { Activity, CheckCircle2, CircleDot, Search, Ticket, X } from 'lucide-react';
import { getAdminStats, getAdminTickets, updateTicketStatus } from '../api/tickets';
import { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import PageLayout from '../components/PageLayout';
import TicketCard from '../components/TicketCard';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import Pagination from '../components/Pagination';
import StatCard from '../components/StatCard';

const PAGE_SIZE = 8;
const STATUSES = ['Open', 'In Progress', 'Resolved'];

function StatusControl({ ticket, placement, busy, onChange }) {
  const id = `${placement}-status-${ticket._id}`;

  return (
    <label className={`admin-status-control admin-status-control-${placement}`} htmlFor={id}>
      {placement === 'desktop' && <span>Status</span>}
      <select
        id={id}
        value={ticket.status}
        disabled={busy}
        onChange={(event) => onChange(ticket, event.target.value)}
        aria-label={`Change status for ${ticket.title}`}
      >
        {STATUSES.map((status) => (
          <option key={status}>{status}</option>
        ))}
      </select>
      {busy && <span className="status-saving">Saving…</span>}
    </label>
  );
}

export default function AdminDashboard() {
  const toast = useToast();
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    search: '',
    sort: 'createdAt',
    order: 'desc',
  });
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statusBusy, setStatusBusy] = useState('');

  // Wait until the user pauses typing so we do not send a request for every keystroke.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setFilters((current) =>
        current.search === searchInput ? current : { ...current, search: searchInput },
      );
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError('');

    try {
      const [ticketsResponse, statsResponse] = await Promise.all([
        getAdminTickets({ ...filters, page, limit: PAGE_SIZE }),
        getAdminStats(),
      ]);

      setResult(ticketsResponse.data.data);
      setStats(statsResponse.data.data.stats);
    } catch (error) {
      const message = getErrorMessage(error);
      setLoadError(message);
      toast(message, 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, page, toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  function changeFilter(field, value) {
    setFilters((current) => ({ ...current, [field]: value }));
    setPage(1);
  }

  function changeSort(event) {
    const [sort, order] = event.target.value.split(':');
    setFilters((current) => ({ ...current, sort, order }));
    setPage(1);
  }

  async function changeStatus(ticket, nextStatus) {
    const previousStatus = ticket.status;
    if (nextStatus === previousStatus) return;

    // Update the row immediately. If the API rejects the change, restore its old status.
    setResult((current) => ({
      ...current,
      tickets: current.tickets.map((item) =>
        item._id === ticket._id ? { ...item, status: nextStatus } : item,
      ),
    }));
    setStatusBusy(ticket._id);

    try {
      const response = await updateTicketStatus(ticket._id, nextStatus);
      const updatedTicket = response.data.data.ticket;
      const removeFromFilteredList = filters.status && filters.status !== nextStatus;

      setResult((current) => ({
        ...current,
        tickets: removeFromFilteredList
          ? current.tickets.filter((item) => item._id !== ticket._id)
          : current.tickets.map((item) =>
              item._id === ticket._id ? { ...item, ...updatedTicket } : item,
            ),
        pagination: removeFromFilteredList
          ? {
              ...current.pagination,
              total: Math.max(0, current.pagination.total - 1),
              pages: Math.ceil(
                Math.max(0, current.pagination.total - 1) / current.pagination.limit,
              ),
            }
          : current.pagination,
      }));
      if (removeFromFilteredList && result?.tickets.length === 1 && page > 1) {
        setPage((current) => current - 1);
      }
      setStats((current) => ({
        ...current,
        [previousStatus]: current[previousStatus] - 1,
        [nextStatus]: current[nextStatus] + 1,
      }));
      toast(`Ticket status updated to ${nextStatus}.`);
    } catch (error) {
      setResult(
        (current) =>
          current && {
            ...current,
            tickets: current.tickets.map((item) =>
              item._id === ticket._id ? { ...item, status: previousStatus } : item,
            ),
          },
      );
      toast(getErrorMessage(error), 'error');
    } finally {
      setStatusBusy('');
    }
  }

  const totalLabel = stats?.total === 1 ? '1 ticket' : `${stats?.total || 0} total tickets`;

  return (
    <PageLayout>
      <div className="dashboard-page admin-page">
        <section className="dashboard-welcome">
          <div>
            <span className="eyebrow">Team overview</span>
            <h1>Support dashboard</h1>
            <p>Review incoming requests and keep every conversation moving.</p>
          </div>
          <div className="admin-total">
            <span className="admin-total-icon">
              <Ticket size={18} />
            </span>
            <div>
              <strong>{stats?.total ?? '—'}</strong>
              <small>{totalLabel}</small>
            </div>
          </div>
        </section>

        <section className="stats-grid" aria-label="Ticket totals by status">
          <StatCard label="Open" value={stats?.Open} icon={CircleDot} tone="blue" />
          <StatCard
            label="In progress"
            value={stats?.['In Progress']}
            icon={Activity}
            tone="amber"
          />
          <StatCard label="Resolved" value={stats?.Resolved} icon={CheckCircle2} tone="green" />
          <StatCard label="All tickets" value={stats?.total} icon={Ticket} tone="purple" />
        </section>

        <section className="ticket-section admin-ticket-section">
          <div className="section-heading admin-section-heading">
            <div>
              <h2>All tickets</h2>
              <p>Search, filter and update support requests.</p>
            </div>
          </div>

          <div className="admin-toolbar">
            <label className="search-field">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search by ticket title…"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                aria-label="Search tickets by title"
              />
              {searchInput && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </label>

            <label className="filter-label">
              Status
              <select
                value={filters.status}
                onChange={(event) => changeFilter('status', event.target.value)}
                aria-label="Filter by status"
              >
                <option value="">All statuses</option>
                {STATUSES.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>

            <label className="filter-label">
              Priority
              <select
                value={filters.priority}
                onChange={(event) => changeFilter('priority', event.target.value)}
                aria-label="Filter by priority"
              >
                <option value="">All priorities</option>
                {['Low', 'Medium', 'High'].map((priority) => (
                  <option key={priority}>{priority}</option>
                ))}
              </select>
            </label>

            <label className="filter-label sort-select">
              Sort
              <select
                value={`${filters.sort}:${filters.order}`}
                onChange={changeSort}
                aria-label="Sort tickets"
              >
                <option value="createdAt:desc">Newest first</option>
                <option value="createdAt:asc">Oldest first</option>
                <option value="updatedAt:desc">Recently updated</option>
                <option value="title:asc">Title A–Z</option>
                <option value="priority:desc">Priority</option>
              </select>
            </label>
          </div>

          {loading ? (
            <div className="ticket-list" aria-label="Loading tickets">
              <Spinner label="Loading all tickets" />
              <div className="skeleton-row" />
              <div className="skeleton-row" />
            </div>
          ) : loadError ? (
            <div className="admin-load-error" role="alert">
              <h3>Tickets could not be loaded</h3>
              <p>{loadError}</p>
              <button className="button button-secondary" onClick={loadDashboard}>
                Try again
              </button>
            </div>
          ) : result?.tickets?.length ? (
            <div className="admin-ticket-list">
              {result.tickets.map((ticket) => (
                <div className="admin-ticket-row" key={ticket._id}>
                  <TicketCard ticket={ticket} admin />
                  <StatusControl
                    ticket={ticket}
                    placement="desktop"
                    busy={statusBusy === ticket._id}
                    onChange={changeStatus}
                  />
                  <StatusControl
                    ticket={ticket}
                    placement="mobile"
                    busy={statusBusy === ticket._id}
                    onChange={changeStatus}
                  />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No tickets found"
              message="Try a different search term or change your filters."
            />
          )}

          {!loadError && (
            <Pagination
              page={page}
              pages={result?.pagination?.pages || 1}
              total={result?.pagination?.total || 0}
              onChange={setPage}
            />
          )}
        </section>
      </div>
    </PageLayout>
  );
}
