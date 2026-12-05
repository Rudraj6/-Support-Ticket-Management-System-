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
import StatusBadge from '../components/StatusBadge';

export default function AdminDashboard() {
  const toast = useToast();
  const [filters, setFilters] = useState({ status: '', priority: '', search: '', sort: 'createdAt', order: 'desc' });
  const [searchInput, setSearchInput] = useState(''); const [page, setPage] = useState(1);
  const [result, setResult] = useState(null); const [stats, setStats] = useState(null); const [loading, setLoading] = useState(true); const [statusBusy, setStatusBusy] = useState('');
  useEffect(() => { const timeout = window.setTimeout(() => { setFilters((current) => current.search === searchInput ? current : { ...current, search: searchInput }); setPage(1); }, 400); return () => window.clearTimeout(timeout); }, [searchInput]);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ticketsResponse, statsResponse] = await Promise.all([getAdminTickets({ ...filters, page, limit: 8 }), getAdminStats()]);
      setResult(ticketsResponse.data.data); setStats(statsResponse.data.data.stats);
    } catch (error) { toast(getErrorMessage(error), 'error'); }
    finally { setLoading(false); }
  }, [filters, page, toast]);
  useEffect(() => { load(); }, [load]);
  function changeFilter(field, value) { setFilters((current) => ({ ...current, [field]: value })); setPage(1); }
  async function changeStatus(ticket, status) {
    const original = ticket.status;
    setResult((current) => ({ ...current, tickets: current.tickets.map((item) => item._id === ticket._id ? { ...item, status } : item) }));
    setStatusBusy(ticket._id);
    try { await updateTicketStatus(ticket._id, status); toast(`Ticket status updated to ${status}.`); await load(); }
    catch (error) { setResult((current) => current && ({ ...current, tickets: current.tickets.map((item) => item._id === ticket._id ? { ...item, status: original } : item) })); toast(getErrorMessage(error), 'error'); }
    finally { setStatusBusy(''); }
  }
  const totalLabel = stats?.total === 1 ? '1 ticket' : `${stats?.total || 0} total tickets`;
  return <PageLayout><div className="dashboard-page admin-page"><section className="dashboard-welcome"><div><span className="eyebrow">Team overview</span><h1>Support dashboard</h1><p>Review incoming requests and keep every conversation moving.</p></div><div className="admin-total"><span className="admin-total-icon"><Ticket size={18}/></span><div><strong>{stats?.total ?? '—'}</strong><small>{totalLabel}</small></div></div></section><section className="stats-grid"><StatCard label="Open" value={stats?.Open} icon={CircleDot} tone="blue"/><StatCard label="In progress" value={stats?.['In Progress']} icon={Activity} tone="amber"/><StatCard label="Resolved" value={stats?.Resolved} icon={CheckCircle2} tone="green"/><StatCard label="All tickets" value={stats?.total} icon={Ticket} tone="purple"/></section><section className="ticket-section admin-ticket-section"><div className="section-heading admin-section-heading"><div><h2>All tickets</h2><p>Search, filter and update support requests.</p></div></div><div className="admin-toolbar"><label className="search-field"><Search size={17}/><input type="search" placeholder="Search by ticket title…" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} aria-label="Search tickets by title"/>{searchInput && <button className="search-clear" onClick={() => setSearchInput('')} aria-label="Clear search"><X size={15}/></button>}</label><label className="filter-label">Status<select value={filters.status} onChange={(event) => changeFilter('status', event.target.value)} aria-label="Filter by status"><option value="">All statuses</option><option>Open</option><option>In Progress</option><option>Resolved</option></select></label><label className="filter-label">Priority<select value={filters.priority} onChange={(event) => changeFilter('priority', event.target.value)} aria-label="Filter by priority"><option value="">All priorities</option><option>Low</option><option>Medium</option><option>High</option></select></label><label className="filter-label sort-select">Sort<select value={`${filters.sort}:${filters.order}`} onChange={(event) => { const [sort, order] = event.target.value.split(':'); setFilters((current) => ({ ...current, sort, order })); setPage(1); }} aria-label="Sort tickets"><option value="createdAt:desc">Newest first</option><option value="createdAt:asc">Oldest first</option><option value="updatedAt:desc">Recently updated</option><option value="title:asc">Title A–Z</option><option value="priority:desc">Priority</option></select></label></div>{loading ? <div className="ticket-list"><Spinner label="Loading all tickets"/><div className="skeleton-row"/><div className="skeleton-row"/></div> : result?.tickets?.length ? <div className="admin-ticket-list">{result.tickets.map((ticket) => <div className="admin-ticket-row" key={ticket._id}><TicketCard ticket={ticket} admin/><div className="admin-status-control"><label htmlFor={`status-${ticket._id}`}>Status</label><select id={`status-${ticket._id}`} value={ticket.status} disabled={statusBusy === ticket._id} onChange={(event) => changeStatus(ticket, event.target.value)} aria-label={`Change status for ${ticket.title}`}><option>Open</option><option>In Progress</option><option>Resolved</option></select>{statusBusy === ticket._id && <span className="status-saving">Saving…</span>}</div><div className="admin-mobile-status"><StatusBadge status={ticket.status}/></div></div>)}</div> : <EmptyState title="No tickets found" message="Try a different search term or change your filters."/>}<Pagination page={page} pages={result?.pagination?.pages || 1} total={result?.pagination?.total || 0} onChange={setPage}/></section></div></PageLayout>;
}
