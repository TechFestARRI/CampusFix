import { useState } from 'react';
import {
  ISSUE_CATEGORIES,
  IS_LIVE_API,
  createIssue,
  validateIssuePayload,
} from '../api/issuesApi';
import { CheckIcon, CopyIcon } from './Icons';
import StatusBadge from './StatusBadge';

export default function ReportIssuePage({ onNavigate }) {
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdIssue, setCreatedIssue] = useState(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const check = validateIssuePayload({ category, location, description });
    if (!check.valid) {
      setError(check.error);
      return;
    }

    setLoading(true);
    try {
      const result = await createIssue(check.cleaned);
      setCreatedIssue(result);
      setCopied(false);
    } catch (err) {
      setError(err?.message || 'Could not submit your issue. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyId() {
    if (!createdIssue?.issueId) return;
    try {
      await navigator.clipboard.writeText(createdIssue.issueId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  function handleReset() {
    setCategory('');
    setLocation('');
    setDescription('');
    setError('');
    setCreatedIssue(null);
    setCopied(false);
  }

  return (
    <main id="main-content" className="app-page">
      <div className="container">
        <div className="app-page-header">
          <div>
            <h1 className="display-section">Report an Issue</h1>
            <p className="body-copy" style={{ marginTop: 10, maxWidth: 600 }}>
              Log a campus maintenance fault in seconds. Do not include phone
              numbers, roll numbers, or personal details.
            </p>
          </div>
          <span className="mode-pill">
            {IS_LIVE_API
              ? 'Live AWS API Gateway'
              : 'Demo Mode · Local mockApi.js'}
          </span>
        </div>

        {createdIssue ? (
          <section className="flat-card form-card" aria-live="polite">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <h2
                style={{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 500,
                  fontSize: '1.5rem',
                }}
              >
                Issue Logged Successfully
              </h2>
              <StatusBadge status={createdIssue.status || 'Received'} />
            </div>

            <p className="body-copy" style={{ marginTop: 12 }}>
              Save your tracking ID below to check status updates anytime on the
              Track Issue page.
            </p>

            <div className="tracking-id-box">
              <div>
                <div className="meta-caption">Tracking ID (issueId)</div>
                <div className="mono-id" data-testid="generated-issue-id">
                  {createdIssue.issueId}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-compact"
                onClick={handleCopyId}
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
                <span>{copied ? 'Copied ID' : 'Copy ID'}</span>
              </button>
            </div>

            <dl
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 16,
                margin: '20px 0 24px',
                paddingTop: 16,
                borderTop: '1px solid var(--hairline)',
              }}
            >
              <div>
                <dt className="meta-caption">Category</dt>
                <dd style={{ margin: '4px 0 0', fontWeight: 500 }}>
                  {createdIssue.category}
                </dd>
              </div>
              <div>
                <dt className="meta-caption">Location</dt>
                <dd style={{ margin: '4px 0 0', fontWeight: 500 }}>
                  {createdIssue.location}
                </dd>
              </div>
              <div>
                <dt className="meta-caption">Submitted (UTC)</dt>
                <dd style={{ margin: '4px 0 0', fontWeight: 500 }}>
                  {createdIssue.createdAt}
                </dd>
              </div>
            </dl>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('track', null, createdIssue.issueId)}
              >
                Track This Issue
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleReset}
              >
                Report Another Issue
              </button>
            </div>
          </section>
        ) : (
          <form
            className="flat-card form-card"
            onSubmit={handleSubmit}
            noValidate
          >
            {error && (
              <div
                className="alert-box alert-error"
                role="alert"
                style={{ marginBottom: 20 }}
              >
                {error}
              </div>
            )}

            <div className="field-group">
              <label htmlFor="issue-category" className="field-label">
                Category
              </label>
              <select
                id="issue-category"
                className="field-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                <option value="">Select a category…</option>
                {ISSUE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="field-group">
              <label htmlFor="issue-location" className="field-label">
                Building / Location
              </label>
              <input
                id="issue-location"
                type="text"
                className="field-control"
                placeholder="e.g., Block A - Room 204"
                maxLength={120}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
              <span className="field-hint">
                Specify the block, floor, room, lab, or hostel wing (3–120
                characters).
              </span>
            </div>

            <div className="field-group">
              <label htmlFor="issue-description" className="field-label">
                Short Description
              </label>
              <textarea
                id="issue-description"
                className="field-control"
                placeholder="e.g., Ceiling fan above row 3 is not working."
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
              <span className="field-hint">
                Keep it factual and concise. Do not enter names, phone numbers,
                or email addresses.
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, paddingTop: 8 }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Submitting Issue…' : 'Submit Issue'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate('track')}
                disabled={loading}
              >
                Track Existing ID
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
