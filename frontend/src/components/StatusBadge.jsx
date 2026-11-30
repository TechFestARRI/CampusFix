export default function StatusBadge({ status }) {
  const normalized = String(status || '').toLowerCase();
  let modifier = 'status-received';
  if (normalized === 'in progress') modifier = 'status-progress';
  else if (normalized === 'resolved') modifier = 'status-resolved';

  return (
    <span className={`status-badge ${modifier}`}>
      <span className="status-dot" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
