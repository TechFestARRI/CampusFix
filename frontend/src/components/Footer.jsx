import { CampusFixMark } from './Icons';

export default function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <div className="brand-mark">
              <CampusFixMark size={22} />
              <span>CampusFix</span>
            </div>
            <p className="meta-caption" style={{ marginTop: 14, maxWidth: 300 }}>
              Serverless campus maintenance issue reporting and live UUID status
              tracking built for Indian colleges and hostels.
            </p>
          </div>

          <div>
            <h3 className="footer-col-title">Platform</h3>
            <ul className="footer-links">
              <li>
                <button type="button" onClick={() => onNavigate('home')}>
                  Home Overview
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('report')}>
                  Report an Issue
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('track')}>
                  Track by ID
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('admin')}>
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">Workflow</h3>
            <ul className="footer-links">
              <li>
                <button type="button" onClick={() => onNavigate('home', 'about')}>
                  Problem &amp; Story
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('home', 'architecture')}>
                  System Architecture
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('brief')}>
                  Idea Brief
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('home', 'sprint-notes')}>
                  Engineering Notes
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-col-title">AWS Stack &amp; Governance</h3>
            <ul className="footer-links">
              <li>
                <a href="#architecture" onClick={(e) => { e.preventDefault(); onNavigate('home', 'architecture'); }}>
                  Amplify → API Gateway
                </a>
              </li>
              <li>
                <a href="#architecture" onClick={(e) => { e.preventDefault(); onNavigate('home', 'architecture'); }}>
                  Lambda → DynamoDB
                </a>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('brief')}>
                  Zero-PII Reporting Rule
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('admin')}>
                  Read-Only Public Queue
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div>
            <span>© 2026 CampusFix. Built for Techfest Campus to Cloud Hackathon.</span>
          </div>

          <div className="footer-social">
            <a
              href="#/brief"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('brief');
              }}
            >
              Idea Brief
            </a>
            <a
              href="#/track"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('track');
              }}
            >
              Live Tracker
            </a>
            <a
              href="#/admin"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('admin');
              }}
            >
              Shared Queue
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
