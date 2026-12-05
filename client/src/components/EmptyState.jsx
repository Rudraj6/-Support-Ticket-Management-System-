import { Inbox } from 'lucide-react';
export default function EmptyState({
  title = 'Nothing here yet',
  message = 'Try changing your filters or come back later.',
  action,
  icon: Icon = Inbox,
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon size={25} />
      </span>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}
