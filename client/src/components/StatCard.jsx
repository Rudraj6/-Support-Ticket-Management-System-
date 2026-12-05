export default function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon stat-${tone}`}>
        <Icon size={20} />
      </div>
      <div>
        <p>{label}</p>
        <strong>{value ?? '—'}</strong>
      </div>
    </article>
  );
}
