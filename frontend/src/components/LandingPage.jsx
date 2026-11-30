import {
  BLOG_POSTS,
  GALLERY_ITEMS,
  STATS_ITEMS,
} from '../data/landingContent';
import { TrendLine } from './Icons';

export default function LandingPage({ onNavigate }) {
  return (
    <main id="main-content">
      {/* 2. Hero: Copy over an edge-to-edge picture, secondary action & trust caption */}
      <section className="hero-section" aria-labelledby="hero-heading">
        <img
          src="/images/hero-campus.jpg"
          alt="Brick and concrete Indian college academic block illuminated at dusk"
          className="hero-bg-img"
        />
        <div className="hero-scrim" aria-hidden="true" />

        <div className="container">
          <div className="hero-content">
            <h1 id="hero-heading" className="display-hero">
              Campus issues,
              <br />
              tracked to resolution.
            </h1>

            <p className="body-lead hero-copy">
              Report classroom, electrical, water, or network faults in seconds
              without informal chats—and follow every ticket from submission to
              fix with a live tracking ID.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('report')}
              >
                Report an Issue
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate('track')}
              >
                Track by ID
              </button>
            </div>

            <p className="hero-trust">
              Serverless AWS prototype · Zero personal phone numbers collected ·
              Instant UUID tracking
            </p>
          </div>
        </div>
      </section>

      {/* 3. About: Heading, introduction and readable body text (2 paragraphs) */}
      <section id="about" className="band" aria-labelledby="about-heading">
        <div className="container">
          <div className="section-opener">
            <h2 id="about-heading" className="display-section">
              Built for campus
              <br />
              clarity from day one
            </h2>
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => onNavigate('brief')}
            >
              Read Idea Brief
            </button>
          </div>

          <div className="about-grid">
            <p className="body-lead">
              Replacing informal WhatsApp groups and paper registers with one
              verifiable maintenance loop.
            </p>

            <div className="about-paragraphs">
              <p className="body-copy">
                Across Indian college campuses, broken ceiling fans, leaking
                water coolers, loose classroom projectors, and dead Wi-Fi access
                points are often flagged across fragmented chats or spoken
                handoffs. Once a message scrolls out of sight, students have no
                receipt confirming whether anyone logged it, and facilities teams
                lack a single clean queue.
              </p>
              <p className="body-copy">
                CampusFix narrows the workflow to four dependable steps: submit a
                structured issue without sharing personal phone numbers, persist
                the record in Amazon DynamoDB under a unique UUID, track its
                status anytime by ID, and review campus-wide counts on a shared
                queue built on Amplify, API Gateway, and Lambda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Stats: Grid of 4 numbers with labels and trend lines */}
      <section id="architecture" className="band" aria-labelledby="stats-heading">
        <div className="container">
          <div className="section-opener">
            <h2 id="stats-heading" className="display-section">
              Structured contract,
              <br />
              zero guesswork
            </h2>
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => onNavigate('admin')}
            >
              Open Admin Queue
            </button>
          </div>

          <div className="stats-grid">
            {STATS_ITEMS.map((item) => (
              <article key={item.label} className="flat-card stat-card">
                <div>
                  <p className="stat-value">{item.value}</p>
                  <p className="stat-label">{item.label}</p>
                </div>
                <div className="stat-trend-row">
                  <span className="stat-trend-note">{item.trend}</span>
                  <TrendLine points={item.points} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Gallery: 4 even full-bleed photos in a grid */}
      <section className="band" aria-labelledby="gallery-heading">
        <div className="container">
          <div className="section-opener">
            <h2 id="gallery-heading" className="display-section">
              Every campus zone,
              <br />
              one reporting flow
            </h2>
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => onNavigate('report')}
            >
              Submit a Report
            </button>
          </div>

          <div className="gallery-grid">
            {GALLERY_ITEMS.map((item) => (
              <article key={item.title} className="gallery-card">
                <img src={item.image} alt={item.alt} loading="lazy" />
                <div className="gallery-overlay">
                  <h3 className="gallery-title">{item.title}</h3>
                  <p className="gallery-subtitle">{item.subtitle}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Blog index: 3 posts with title, date, author, and full-bleed photo */}
      <section id="sprint-notes" className="band" aria-labelledby="blog-heading">
        <div className="container">
          <div className="section-opener">
            <h2 id="blog-heading" className="display-section">
              Engineering notes
              <br />
              from the sprint
            </h2>
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => onNavigate('brief')}
            >
              View Project Brief
            </button>
          </div>

          <div className="blog-grid">
            {BLOG_POSTS.map((post) => (
              <article key={post.id} className="blog-card">
                <div className="blog-thumb-wrap">
                  <img src={post.image} alt={post.alt} loading="lazy" />
                </div>
                <div className="blog-body">
                  <p className="meta-caption">
                    {post.date} · {post.author}
                  </p>
                  <h3 className="blog-title">{post.title}</h3>
                  <p className="body-copy" style={{ fontSize: '0.9375rem' }}>
                    {post.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Closing: Copy beside a full-bleed image, secondary action & intro text */}
      <section className="band" aria-labelledby="closing-heading">
        <div className="container">
          <div className="section-opener">
            <h2 id="closing-heading" className="display-section">
              Ready to log
              <br />
              or trace an issue?
            </h2>
            <button
              type="button"
              className="btn btn-primary btn-compact"
              onClick={() => onNavigate('report')}
            >
              Report an Issue
            </button>
          </div>

          <div className="closing-grid">
            <div className="flat-card closing-copy-panel">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <p className="body-lead">
                  Walk through the complete CampusFix flow in under sixty seconds.
                </p>
                <p className="body-copy">
                  Submit a sample classroom or electrical issue, copy the
                  generated UUID v4 tracking ID with one click, and verify its
                  initial &ldquo;Received&rdquo; state on the Track Issue screen
                  and shared Admin Queue.
                </p>
              </div>

              <a
                href="#/track"
                className="closing-inline-link"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('track');
                }}
              >
                Track an existing issue ID →
              </a>
            </div>

            <div className="closing-media">
              <img
                src="/images/closing-campus.jpg"
                alt="Evening facade of an Indian college academic block with lit study halls"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
