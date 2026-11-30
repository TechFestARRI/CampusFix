import { useEffect, useState } from 'react';
import { ISSUE_STATUSES, listIssues, updateIssueStatus } from '../api/issuesApi';
import { getAdminToken, isCampusFixAdmin, signOutAdmin, startAdminLogin } from '../auth/cognito';
import { CheckIcon, CopyIcon } from './Icons';
import StatusBadge from './StatusBadge';

export default function AdminDashboardPage({ onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [issues, setIssues] = useState([]);
  const [counts, setCounts] = useState({ total: 0, received: 0, inProgress: 0, resolved: 0 });
  const [statusFilter, setStatusFilter] = useState('All');
  const [copiedId, setCopiedId] = useState('');
  const [adminToken, setAdminToken] = useState(getAdminToken());
  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [updatingId, setUpdatingId] = useState('');

  const isAdmin = isCampusFixAdmin(adminToken);

  async function loadQueue() {
    setLoading(true);
    setError('');
    try {
      const data = await listIssues();
      setIssues(data.issues || []);
      setCounts(data.counts || { total: 0, received: 0, inProgress: 0, resolved: 0 });
    } catch (err) {
      setError(err?.message || 'Failed to load issues queue.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQueue();
    const syncAuth = () => setAdminToken(getAdminToken());
    const authError = (event) => setError(event.detail || 'Cognito sign-in failed.');
    window.addEventListener('campusfix-auth-changed', syncAuth);
    window.addEventListener('campusfix-auth-error', authError);
    return () => {
      window.removeEventListener('campusfix-auth-changed', syncAuth);
      window.removeEventListener('campusfix-auth-error', authError);
    };
  }, []);

  async function handleCopy(id) {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1800);
    } catch {
      setCopiedId('');
    }
  }

  async function handleStatusUpdate(issueId) {
    const status = selectedStatuses[issueId];
    if (!status || !isAdmin) return;
    setUpdatingId(issueId);
    setError('');
    try {
      await updateIssueStatus(issueId, status, adminToken);
      await loadQueue();
    } catch (err) {
      setError(err?.message || 'Failed to update issue status.');
    } finally {
      setUpdatingId('');
    }
  }

  const visibleIssues = statusFilter === 'All'
    ? issues
    : issues.filter((item) => item.status === statusFilter);

  return (
    <main id="main-content" className="app-page">
      <div className="container">
        <div className="app-page-header">
          <div>
            <h1 className="display-section">Admin Dashboard</h1>
            <p className="body-copy" style={{ marginTop: 10, maxWidth: 660 }}>
              Shared campus maintenance queue with summary counts and recent issues.
              {isAdmin ? ' You are signed in as a CampusFix administrator.' : ' Sign in as an administrator to update issue statuses.'}
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <span className="mode-pill">Live AWS DynamoDB Queue (ap-southeast-2)</span>
            {isAdmin ? (
              <button type="button" className="btn btn-secondary btn-compact" onClick={signOutAdmin}>Sign out</button>
            ) : (
              <button type="button" className="btn btn-primary btn-compact" onClick={startAdminLogin}>Admin Sign in</button>
            )}
            <button type="button" className="btn btn-secondary btn-compact" onClick={loadQueue} disabled={loading}>
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </div>

        <section aria-label="Issue summary counts" style={{ marginBottom: 32 }}>
          <div className="stats-grid">
            <article className="flat-card stat-card"><div><p className="stat-value">{counts.total}</p><p className="stat-label">Total Reports</p></div><div className="stat-trend-row"><span className="stat-trend-note">All tracked records</span></div></article>
            <article className="flat-card stat-card"><div><p className="stat-value">{counts.received}</p><p className="stat-label">Received</p></div><div className="stat-trend-row"><span className="stat-trend-note">Awaiting triage</span></div></article>
            <article className="flat-card stat-card"><div><p className="stat-value">{counts.inProgress}</p><p className="stat-label">In Progress</p></div><div className="stat-trend-row"><span className="stat-trend-note">Assigned to staff</span></div></article>
            <article className="flat-card stat-card"><div><p className="stat-value">{counts.resolved}</p><p className="stat-label">Resolved</p></div><div className="stat-trend-row"><span className="stat-trend-note">Verified completed</span></div></article>
          </div>
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} role="group" aria-label="Filter by status">
            {['All', ...ISSUE_STATUSES].map((status) => (
              <button key={status} type="button" className={`btn btn-compact ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setStatusFilter(status)}>{status}</button>
            ))}
          </div>
          <button type="button" className="btn btn-primary btn-compact" onClick={() => onNavigate('report')}>+ Report Issue</button>
        </div>

        {error && <div className="alert-box alert-error" role="alert" style={{ marginBottom: 20 }}>{error}</div>}
        {!adminToken && <p className="body-copy" style={{ marginBottom: 16 }}>The queue is public to view. Sign in to update statuses.</p>}
        {adminToken && !isAdmin && <div className="alert-box alert-error" role="alert" style={{ marginBottom: 20 }}>This account is not a member of CampusFixAdmins.</div>}

        <div className="table-wrap">
          <table className="issues-table">
            <thead><tr><th>Tracking ID</th><th>Category</th><th>Location</th><th>Description</th><th>Status</th><th>Updated (UTC)</th></tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ color: 'var(--text-muted)' }}>Loading maintenance queue…</td></tr>
              ) : visibleIssues.length === 0 ? (
                <tr><td colSpan={6} style={{ color: 'var(--text-muted)' }}>No issues match the selected filter.</td></tr>
              ) : visibleIssues.map((item) => (
                <tr key={item.issueId}>
                  <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button type="button" onClick={() => onNavigate('track', null, item.issueId)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--accent)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', fontSize: '0.8125rem', textDecoration: 'underline', textUnderlineOffset: 3 }} title="Open in Track Issue">{item.issueId.slice(0, 8)}…</button>
                    <button type="button" aria-label={`Copy ID ${item.issueId}`} onClick={() => handleCopy(item.issueId)} style={{ background: 'none', border: '1px solid var(--hairline-strong)', borderRadius: 6, padding: '4px 6px', cursor: 'pointer', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center' }}>{copiedId === item.issueId ? <CheckIcon /> : <CopyIcon />}</button>
                  </div></td>
                  <td>{item.category}</td><td>{item.location}</td><td style={{ maxWidth: 320 }}>{item.description}</td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
                      <StatusBadge status={item.status} />
                      {isAdmin && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                          <select aria-label={`New status for ${item.issueId}`} value={selectedStatuses[item.issueId] || item.status} onChange={(event) => setSelectedStatuses((current) => ({ ...current, [item.issueId]: event.target.value }))} style={{ maxWidth: 140, padding: '5px 8px', border: '1px solid var(--hairline-strong)', borderRadius: 6, background: 'var(--bg-surface)' }}>
                            {ISSUE_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                          </select>
                          <button type="button" className="btn btn-secondary btn-compact" disabled={updatingId === item.issueId || (selectedStatuses[item.issueId] || item.status) === item.status} onClick={() => handleStatusUpdate(item.issueId)}>{updatingId === item.issueId ? 'Saving…' : 'Update'}</button>
                        </div>
                      )}
                    </div>
                  </td>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>{item.updatedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
