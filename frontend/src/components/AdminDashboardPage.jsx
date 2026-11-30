import { useEffect, useState } from 'react';
import { IS_LIVE_API, ISSUE_STATUSES, listIssues } from '../api/issuesApi';
import { CheckIcon, CopyIcon } from './Icons';
import StatusBadge from './StatusBadge';

export default function AdminDashboardPage({ onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [issues, setIssues] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    received: 0,
    inProgress: 0,
    resolved: 0,
  });
  const [statusFilter, setStatusFilter] = useState('All');
  const [copiedId, setCopiedId] = useState('');

  async function loadQueue() {
    setLoading(true);
    setError('');
    try {
      const data = await listIssues();
      setIssues(data.issues || []);
      setCounts(
        data.counts || { total: 0, received: 0, inProgress: 0, resolved: 0 }
      );
    } catch (err) {
      setError(err?.message || 'Failed to load issues queue.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQueue();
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

  const visibleIssues =
    statusFilter === 'All'
      ? issues
      : issues.filter((item) => item.status === statusFilter);

  return (
    <main id="main-content" className="app-page">
      <div className="container">
        <div className="app-page-header">
          <div>
            <h1 className="display-section">Admin Dashboard</h1>
            <p className="body-copy" style={{ marginTop: 10, maxWidth: 660 }}>
              Shared campus maintenance queue with summary counts and recent
              issues. Read-only in the public prototype; authenticated{' '}
              <code>PATCH</code> status updates require Amazon Cognito JWT
              authorization in the campus pilot.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <span className="mode-pill">
              {IS_LIVE_API
                ? 'Live AWS DynamoDB Queue'
                : 'Sample / Demo Data (mockApi.js)'}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={loadQueue}
              disabled={loading}
            >
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* Summary Counts */}
        <section aria-label="Issue summary counts" style={{ marginBottom: 32 }}>
          <div className="stats-grid">
            <article className="flat-card stat-card">
              <div>
                <p className="stat-value">{counts.total}</p>
                <p className="stat-label">Total Reports</p>
              </div>
              <div className="stat-trend-row">
                <span className="stat-trend-note">All tracked records</span>
              </div>
            </article>
            <article className="flat-card stat-card">
              <div>
                <p className="stat-value">{counts.received}</p>
                <p className="stat-label">Received</p>
              </div>
              <div className="stat-trend-row">
                <span className="stat-trend-note">Awaiting triage</span>
              </div>
            </article>
            <article className="flat-card stat-card">
              <div>
                <p className="stat-value">{counts.inProgress}</p>
                <p className="stat-label">In Progress</p>
              </div>
              <div className="stat-trend-row">
                <span className="stat-trend-note">Assigned to staff</span>
              </div>
            </article>
            <article className="flat-card stat-card">
              <div>
                <p className="stat-value">{counts.resolved}</p>
                <p className="stat-label">Resolved</p>
              </div>
              <div className="stat-trend-row">
                <span className="stat-trend-note">Verified completed</span>
              </div>
            </article>
          </div>
        </section>

        {/* Filter Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} role="group" aria-label="Filter by status">
            {['All', ...ISSUE_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                className={`btn btn-compact ${
                  statusFilter === status ? 'btn-primary' : 'btn-secondary'
                }`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-primary btn-compact"
            onClick={() => onNavigate('report')}
          >
            + Report Issue
          </button>
        </div>

        {error && (
          <div className="alert-box alert-error" role="alert" style={{ marginBottom: 20 }}>
            {error}
          </div>
        )}

        <div className="table-wrap">
          <table className="issues-table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Category</th>
                <th>Location</th>
                <th>Description</th>
                <th>Status</th>
                <th>Updated (UTC)</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ color: 'var(--text-muted)' }}>
                    Loading maintenance queue…
                  </td>
                </tr>
              ) : visibleIssues.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: 'var(--text-muted)' }}>
                    No issues match the selected filter.
                  </td>
                </tr>
              ) : (
                visibleIssues.map((item) => (
                  <tr key={item.issueId}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => onNavigate('track', null, item.issueId)}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            color: 'var(--accent)',
                            fontFamily:
                              'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                            fontSize: '0.8125rem',
                            textDecoration: 'underline',
                            textUnderlineOffset: 3,
                          }}
                          title="Open in Track Issue"
                        >
                          {item.issueId.slice(0, 8)}…
                        </button>
                        <button
                          type="button"
                          aria-label={`Copy ID ${item.issueId}`}
                          onClick={() => handleCopy(item.issueId)}
                          style={{
                            background: 'none',
                            border: '1px solid var(--hairline-strong)',
                            borderRadius: 6,
                            padding: '4px 6px',
                            cursor: 'pointer',
                            color: 'var(--text-secondary)',
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          {copiedId === item.issueId ? (
                            <CheckIcon />
                          ) : (
                            <CopyIcon />
                          )}
                        </button>
                      </div>
                    </td>
                    <td>{item.category}</td>
                    <td>{item.location}</td>
                    <td style={{ maxWidth: 320 }}>{item.description}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                      {item.updatedAt}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
