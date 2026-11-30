export default function IdeaBriefPage({ onNavigate }) {
  return (
    <main id="main-content" className="app-page">
      <div className="container">
        <div className="app-page-header">
          <div>
            <h1 className="display-section">CampusFix Idea Brief</h1>
            <p className="body-copy" style={{ marginTop: 10, maxWidth: 660 }}>
              Problem definition, target users, end-to-end serverless workflow,
              and evidence-based impact hypothesis for the Techfest Campus to
              Cloud Hackathon.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-compact"
            onClick={() => onNavigate('report')}
          >
            Try Report Flow
          </button>
        </div>

        <div style={{ display: 'grid', gap: 20 }}>
          <section className="flat-card" style={{ padding: 28 }}>
            <h2
              style={{
                margin: '0 0 12px',
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
                fontSize: '1.35rem',
              }}
            >
              1. The Problem on Indian Campuses
            </h2>
            <p className="body-copy">
              In many Indian colleges and hostels, routine infrastructure faults—a
              non-working classroom ceiling fan, a leaking corridor water cooler,
              a faulty projector port, or a dead Wi-Fi access point—are reported
              through informal WhatsApp messages, paper registers at hostel
              wardens&rsquo; desks, or verbal handoffs. Students rarely receive a
              ticket confirmation or status update, leading to duplicate messages
              and uncertainty over whether maintenance staff ever saw the report.
            </p>
          </section>

          <section className="flat-card" style={{ padding: 28 }}>
            <h2
              style={{
                margin: '0 0 12px',
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
                fontSize: '1.35rem',
              }}
            >
              2. Target Users
            </h2>
            <ul
              className="body-copy"
              style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 10 }}
            >
              <li>
                <strong>Students:</strong> Need a zero-friction, privacy-safe way
                (no phone number collection) to log faults in under 30 seconds
                and track progress by ID.
              </li>
              <li>
                <strong>Campus Facilities Staff:</strong> Need a clean,
                structured queue sorted by category and building location rather
                than scattered chat threads.
              </li>
              <li>
                <strong>Campus Administrators:</strong> Need a consolidated view
                of Received, In Progress, and Resolved counts to identify
                recurring block-level bottlenecks.
              </li>
            </ul>
          </section>

          <section className="flat-card" style={{ padding: 28 }}>
            <h2
              style={{
                margin: '0 0 12px',
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
                fontSize: '1.35rem',
              }}
            >
              3. Solution Workflow &amp; AWS Serverless Stack
            </h2>
            <p className="body-copy" style={{ marginBottom: 12 }}>
              <strong>Submit → Store in DynamoDB → Track by ID → View Dashboard:</strong>{' '}
              Hosted on <strong>AWS Amplify Hosting</strong>, the frontend sends
              validated reports to <strong>Amazon API Gateway (HTTP API)</strong>,
              which invokes <strong>AWS Lambda</strong> to generate a unique UUID
              v4 <code>issueId</code> and UTC timestamps before storing the item
              in <strong>Amazon DynamoDB</strong>.
            </p>
            <p className="meta-caption">
              Security rule: Public forms collect zero PII; admin status updates
              (PATCH) are gated behind Amazon Cognito + API Gateway JWT
              authorization (read-only in this prototype fallback).
            </p>
          </section>

          <section className="flat-card" style={{ padding: 28 }}>
            <h2
              style={{
                margin: '0 0 12px',
                fontFamily: 'var(--font-display)',
                fontWeight: 500,
                fontSize: '1.35rem',
              }}
            >
              4. Evidence-Based Impact Hypothesis
            </h2>
            <p className="body-copy">
              By replacing informal chat complaints with unique UUID receipts and
              a single shared queue, CampusFix eliminates ambiguity over whether
              a complaint was logged, reduces duplicate follow-ups for the same
              room fault, and creates an auditable trail across academic blocks
              and hostels that can be measured directly during a campus pilot.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
