import { useEffect, useState } from 'react';
import { IS_LIVE_API, getIssueById } from '../api/issuesApi';
import { CheckIcon, CopyIcon } from './Icons';
import StatusBadge from './StatusBadge';

const SAMPLE_IDS = [
  '7f4c9a12-3b8e-4d1a-9f21-8c6e4b1029a1',
  '3a91e5d0-74c2-48b9-a103-5d2f9e81c4b2',
  '9c12b4f8-1e67-42d4-8b59-1a7c3d90e2f3',
];

export default function TrackIssuePage({ initialIssueId = '', onNavigate }) {
  const [queryId, setQueryId] = useState(initialIssueId);
  const [loading, setLoading] = useState(false);
  const [issue, setIssue] = useState(null);
  const [notFoundMessage, setNotFoundMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  async function runLookup(targetId) {
    const cleaned = String(targetId || '').trim();
    setErrorMessage('');
    setNotFoundMessage('');
    setIssue(null);

    if (!cleaned) {
      setErrorMessage('Please enter a tracking ID to look up.');
      return;
    }

    setLoading(true);
    try {
      const record = await getIssueById(cleaned);
      setIssue(record);
    } catch (err) {
      if (err?.status === 404) {
        setNotFoundMessage(
          `Issue not found for tracking ID "${cleaned}". Check the UUID and try again.`
        );
      } else {
        setErrorMessage(err?.message || 'Unable to retrieve issue status.');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialIssueId) {
      setQueryId(initialIssueId);
      runLookup(initialIssueId);
    }
  }, [initialIssueId]);

  function handleSubmit(e) {
    e.preventDefault();
    runLookup(queryId);
  }

  async function handleCopyId() {
    if (!issue?.issueId) return;
    try {
      await navigator.clipboard.writeText(issue.issueId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <main id="main-content" className="app-page">
      <div className="container">
        <div className="app-page-header">
          <div>
            <h1 className="display-section">Track Issue</h1>
            <p className="body-copy" style={{ marginTop: 10, maxWidth: 600 }}>
              Paste your tracking ID to check current maintenance progress and
              last-updated timestamp.
            </p>
          </div>
          <span className="mode-pill">
            {IS_LIVE_API
              ? 'Live AWS API Gateway'
              : 'Demo Mode · Local mockApi.js'}
          </span>
        </div>

        <form
          className="flat-card form-card"
          onSubmit={handleSubmit}
          noValidate
          style={{ marginBottom: 24 }}
        >
          <div className="field-group" style={{ marginBottom: 16 }}>
            <label htmlFor="track-issue-id" className="field-label">
              Tracking ID (issueId)
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <input
                id="track-issue-id"
                type="text"
                className="field-control"
                style={{ flex: '1 1 280px' }}
                placeholder="Paste UUID e.g. 7f4c9a12-3b8e-4d1a-9f21-8c6e4b1029a1"
                value={queryId}
                onChange={(e) => setQueryId(e.target.value)}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Searching…' : 'Check Status'}
              </button>
            </div>
          </div>

          {!IS_LIVE_API && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <span className="meta-caption">Try sample demo IDs:</span>
              {SAMPLE_IDS.map((sample, idx) => (
                <button
                  key={sample}
                  type="button"
                  className="btn btn-secondary btn-compact"
                  style={{ minHeight: 32, padding: '4px 10px', fontSize: '0.75rem' }}
                  onClick={() => {
                    setQueryId(sample);
                    runLookup(sample);
                  }}
                >
                  Sample #{idx + 1}
                </button>
              ))}
            </div>
          )}
        </form>

        {errorMessage && (
          <div className="alert-box alert-error form-card" role="alert">
            {errorMessage}
          </div>
        )}

        {notFoundMessage && (
          <section className="flat-card form-card" role="status">
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
                fontSize: '1.35rem',
              }}
            >
              Issue not found
            </h2>
            <p className="body-copy" style={{ marginTop: 10 }}>
              {notFoundMessage}
            </p>
            <div style={{ marginTop: 20 }}>
              <button
                type="button"
                className="btn btn-secondary btn-compact"
                onClick={() => onNavigate('report')}
              >
                Submit a New Issue
              </button>
            </div>
          </section>
        )}

        {issue && (
          <section className="flat-card form-card" aria-live="polite">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                paddingBottom: 16,
                borderBottom: '1px solid var(--hairline)',
              }}
            >
              <div>
                <span className="meta-caption">Current Status</span>
                <h2
                  style={{
                    margin: '4px 0 0',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 500,
                    fontSize: '1.5rem',
                  }}
                >
                  {issue.category} — {issue.location}
                </h2>
              </div>
              <StatusBadge status={issue.status} />
            </div>

            <div className="tracking-id-box">
              <div>
                <div className="meta-caption">Tracking ID</div>
                <div className="mono-id">{issue.issueId}</div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-compact"
                onClick={handleCopyId}
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
                <span>{copied ? 'Copied' : 'Copy ID'}</span>
              </button>
            </div>

            <p className="body-copy">{issue.description}</p>

            <dl
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 16,
                margin: '24px 0 0',
                paddingTop: 16,
                borderTop: '1px solid var(--hairline)',
              }}
            >
              <div>
                <dt className="meta-caption">Created (UTC)</dt>
                <dd style={{ margin: '4px 0 0', fontWeight: 500 }}>
                  {issue.createdAt}
                </dd>
              </div>
              <div>
                <dt className="meta-caption">Last Updated (UTC)</dt>
                <dd style={{ margin: '4px 0 0', fontWeight: 500 }}>
                  {issue.updatedAt}
                </dd>
              </div>
            </dl>
          </section>
        )}
      </div>
    </main>
  );
}
