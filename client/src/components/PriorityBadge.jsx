import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
const icons = { Low: ArrowDown, Medium: Minus, High: ArrowUp };
export default function PriorityBadge({ priority }) {
  const Icon = icons[priority] || Minus;
  return (
    <span className={`badge badge-priority priority-${priority?.toLowerCase()}`}>
      <Icon size={14} />
      {priority}
    </span>
  );
}
