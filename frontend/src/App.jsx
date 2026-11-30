import { useEffect, useState } from 'react';
import { completeAdminLogin } from './auth/cognito';
import AdminDashboardPage from './components/AdminDashboardPage';
import Footer from './components/Footer';
import Header from './components/Header';
import IdeaBriefPage from './components/IdeaBriefPage';
import LandingPage from './components/LandingPage';
import ReportIssuePage from './components/ReportIssuePage';
import TrackIssuePage from './components/TrackIssuePage';

function parseHash() {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === '/' || raw === '/home') {
    return { route: 'home', trackId: '' };
  }
  if (raw.startsWith('/report')) {
    return { route: 'report', trackId: '' };
  }
  if (raw.startsWith('/track/')) {
    return {
      route: 'track',
      trackId: decodeURIComponent(raw.slice('/track/'.length)),
    };
  }
  if (raw.startsWith('/track')) {
    return { route: 'track', trackId: '' };
  }
  if (raw.startsWith('/admin')) {
    return { route: 'admin', trackId: '' };
  }
  if (raw.startsWith('/brief')) {
    return { route: 'brief', trackId: '' };
  }
  return { route: 'home', trackId: '' };
}

export default function App() {
  const initial = parseHash();
  const [route, setRoute] = useState(initial.route);
  const [trackId, setTrackId] = useState(initial.trackId);

  useEffect(() => {
    completeAdminLogin().catch((error) => {
      window.dispatchEvent(new CustomEvent('campusfix-auth-error', { detail: error.message }));
      window.history.replaceState({}, document.title, `${window.location.origin}${window.location.pathname}${window.location.hash}`);
    });

    const onHashChange = () => {
      const next = parseHash();
      setRoute(next.route);
      setTrackId(next.trackId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  function navigate(nextRoute, anchorId = null, issueId = '') {
    setRoute(nextRoute);
    setTrackId(issueId || '');

    if (nextRoute === 'home') {
      window.location.hash = '/';
      if (anchorId) {
        setTimeout(() => {
          const el = document.getElementById(anchorId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (nextRoute === 'track' && issueId) {
      window.location.hash = `/track/${encodeURIComponent(issueId)}`;
    } else {
      window.location.hash = `/${nextRoute}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Header currentRoute={route} onNavigate={navigate} />

      {route === 'home' && <LandingPage onNavigate={navigate} />}
      {route === 'report' && <ReportIssuePage onNavigate={navigate} />}
      {route === 'track' && (
        <TrackIssuePage initialIssueId={trackId} onNavigate={navigate} />
      )}
      {route === 'admin' && <AdminDashboardPage onNavigate={navigate} />}
      {route === 'brief' && <IdeaBriefPage onNavigate={navigate} />}

      <Footer onNavigate={navigate} />
    </>
  );
}
