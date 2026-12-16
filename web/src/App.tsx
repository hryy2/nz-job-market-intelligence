import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header, type RouteView } from './components/Header';
import { BrowsePage } from './pages/BrowsePage';
import { CareerProfilePage } from './pages/CareerProfilePage';
import { HomePage } from './pages/HomePage';
import { MatchSkillsPage } from './pages/MatchSkillsPage';
import type { CorrectionSuggestion } from './types/careers';

type ParsedRoute = {
  view: RouteView;
  occupationCode: string;
};

function parseHash(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#/, '') || '/';
  if (cleaned === '/' || cleaned === '') {
    return { view: 'home', occupationCode: 'T00048' };
  }
  if (cleaned.startsWith('/browse')) {
    return { view: 'browse', occupationCode: 'T00048' };
  }
  if (cleaned.startsWith('/match')) {
    return { view: 'match', occupationCode: 'T00048' };
  }
  if (cleaned.startsWith('/occupation/')) {
    const code = cleaned.replace('/occupation/', '').split(/[/?#]/)[0] || 'T00048';
    return { view: 'profile', occupationCode: code };
  }
  return { view: 'home', occupationCode: 'T00048' };
}

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseHash(window.location.hash));
  const [lastOccupationCode, setLastOccupationCode] = useState<string>('T00048');
  const [browseFieldFilter, setBrowseFieldFilter] = useState<string>('all');
  const [suggestionsByCode, setSuggestionsByCode] = useState<
    Record<string, CorrectionSuggestion[]>
  >({});

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash(window.location.hash);
      setRoute(next);
      if (next.view === 'profile') {
        setLastOccupationCode(next.occupationCode);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (hash: string) => {
    if (hash === '#/browse') {
      setBrowseFieldFilter('all');
    }
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      const next = parseHash(hash);
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleBrowseField = (fieldLabel: string) => {
    setBrowseFieldFilter(fieldLabel);
    window.location.hash = '#/browse';
  };

  const handleAddSuggestion = (
    occupationCode: string,
    suggestedAnzsco: string,
    note: string
  ) => {
    setSuggestionsByCode((prev) => {
      const existing = prev[occupationCode] ?? [];
      return {
        ...prev,
        [occupationCode]: [
          ...existing,
          {
            id: `${occupationCode}-${Date.now()}`,
            occupation_code: occupationCode,
            suggested_anzsco: suggestedAnzsco,
            note,
            submitted_at: new Date().toISOString(),
          },
        ],
      };
    });
  };

  return (
    <div>
      <Header
        currentView={route.view}
        activeOccupationCode={lastOccupationCode}
        onNavigate={navigate}
      />

      {route.view === 'home' && (
        <HomePage onNavigate={navigate} onBrowseField={handleBrowseField} />
      )}

      {route.view === 'browse' && (
        <BrowsePage
          key={browseFieldFilter}
          initialFieldFilter={browseFieldFilter}
          onNavigate={navigate}
        />
      )}

      {route.view === 'match' && <MatchSkillsPage onNavigate={navigate} />}

      {route.view === 'profile' && (
        <CareerProfilePage
          occupationCode={route.occupationCode}
          suggestionsByCode={suggestionsByCode}
          onAddSuggestion={handleAddSuggestion}
          onNavigate={navigate}
        />
      )}

      <Footer />
    </div>
  );
}
