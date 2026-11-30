import { useState } from 'react';
import { CampusFixMark, CloseIcon, MenuIcon } from './Icons';

export default function Header({ currentRoute, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (route, anchorId) => {
    setMenuOpen(false);
    onNavigate(route, anchorId);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          href="#/"
          className="brand-mark"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
        >
          <CampusFixMark size={24} />
          <span>CampusFix</span>
        </a>

        <nav className="nav-desktop" aria-label="Primary navigation">
          <a
            href="#/report"
            className={`nav-link ${currentRoute === 'report' ? 'is-active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              handleNav('report');
            }}
          >
            Report Issue
          </a>
          <a
            href="#/track"
            className={`nav-link ${currentRoute === 'track' ? 'is-active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              handleNav('track');
            }}
          >
            Track Issue
          </a>
          <a
            href="#/admin"
            className={`nav-link ${currentRoute === 'admin' ? 'is-active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              handleNav('admin');
            }}
          >
            Admin Queue
          </a>
          <a
            href="#architecture"
            className="nav-link"
            onClick={(e) => {
              e.preventDefault();
              handleNav('home', 'architecture');
            }}
          >
            Architecture
          </a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-primary btn-compact header-desktop-cta"
            onClick={() => handleNav('report')}
          >
            Report an Issue
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav-drawer"
        className={`mobile-drawer ${menuOpen ? 'is-open' : ''}`}
        aria-label="Mobile navigation"
      >
        <a
          href="#/report"
          className={`nav-link ${currentRoute === 'report' ? 'is-active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            handleNav('report');
          }}
        >
          Report Issue
        </a>
        <a
          href="#/track"
          className={`nav-link ${currentRoute === 'track' ? 'is-active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            handleNav('track');
          }}
        >
          Track Issue
        </a>
        <a
          href="#/admin"
          className={`nav-link ${currentRoute === 'admin' ? 'is-active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            handleNav('admin');
          }}
        >
          Admin Queue
        </a>
        <a
          href="#architecture"
          className="nav-link"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home', 'architecture');
          }}
        >
          Architecture
        </a>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => handleNav('report')}
        >
          Report an Issue
        </button>
      </nav>
    </header>
  );
}
