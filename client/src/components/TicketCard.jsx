import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, ChevronRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';

const date = (value) =>
  new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(
    new Date(value),
  );
export default function TicketCard({ ticket, admin = false }) {
  return (
    <Link
      className="ticket-card"
      to={admin ? `/admin/tickets/${ticket._id}` : `/tickets/${ticket._id}`}
    >
      <div className="ticket-card-main">
        <div className="ticket-card-title">
          <span className="ticket-number">#{ticket._id.slice(-6).toUpperCase()}</span>
          <h3>{ticket.title}</h3>
        </div>
        <p className="ticket-excerpt">{ticket.description}</p>
        <div className="ticket-card-meta">
          <span>
            <CalendarDays size={14} />
            {date(ticket.createdAt)}
          </span>
          {admin && (
            <span className="creator-name">{ticket.createdBy?.name || 'Unknown user'}</span>
          )}
        </div>
      </div>
      <div className="ticket-card-side">
        <StatusBadge status={ticket.status} />
        <PriorityBadge priority={ticket.priority} />
        <span className="ticket-card-arrow">
          <ArrowUpRight size={17} />
        </span>
      </div>
      <ChevronRight className="ticket-card-chevron" size={19} />
    </Link>
  );
}
