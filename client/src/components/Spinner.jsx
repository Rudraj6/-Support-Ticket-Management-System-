export default function Spinner({ fullPage = false, label = 'Loading' }) {
  return (
    <div className={fullPage ? 'spinner-page' : 'spinner-wrap'} role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
