import { Circle, CircleCheck, Clock3 } from 'lucide-react';
const icons = { Open: Circle, 'In Progress': Clock3, Resolved: CircleCheck };
export default function StatusBadge({ status }) {
  const Icon = icons[status] || Circle;
  return (
    <span className={`badge badge-status status-${status?.toLowerCase().replaceAll(' ', '-')}`}>
      <Icon size={14} />
      {status}
    </span>
  );
}
