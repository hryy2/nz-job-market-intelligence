import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header, type RouteView } from './components/Header';
import { BrowsePage } from './pages/BrowsePage';
import { CareerProfilePage } from './pages/CareerProfilePage';
import { HomePage } from './pages/HomePage';
import { loadListing, loadMeta, useAsync, type ListingEntry, type Meta } from './data/api';

// MatchSkillsPage.tsx is out of scope (CLAUDE.md 暂不做) and is not routed.

type ParsedRoute = { view: RouteView; occupationCode: string | null };

function parseHash(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#/, '') || '/';
  if (cleaned.startsWith('/browse')) return { view: 'browse', occupationCode: null };
  if (cleaned.startsWith('/occupation/')) {
    const code = cleaned.replace('/occupation/', '').split(/[/?#]/)[0];
    return { view: 'profile', occupationCode: code || null };
  }
  return { view: 'home', occupationCode: null };
}

export type SiteData = { meta: Meta; listing: ListingEntry[] };

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseHash(window.location.hash));
  const [lastOccupationCode, setLastOccupationCode] = useState<string | null>(route.occupationCode);
  const [browseFieldFilter, setBrowseFieldFilter] = useState<string>('all');
  const site = useAsync<SiteData>(
    () => Promise.all([loadMeta(), loadListing()]).then(([meta, listing]) => ({ meta, listing })),
    []
  );

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash(window.location.hash);
      setRoute(next);
      if (next.view === 'profile') setLastOccupationCode(next.occupationCode);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (hash: string) => {
    if (hash === '#/browse') setBrowseFieldFilter('all');
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRoute(parseHash(hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleBrowseField = (fieldLabel: string) => {
    setBrowseFieldFilter(fieldLabel);
    window.location.hash = '#/browse';
  };

  if (site.status !== 'ok') {
    return (
      <main className="page" style={{ padding: '64px 0' }}>
        {site.status === 'loading' ? (
          <p className="lede">Loading…</p>
        ) : (
          <div className="callout-terra" role="alert">
            <b>Could not load the data.</b> {site.error}
          </div>
        )}
      </main>
    );
  }
  const data = site.data;

  return (
    <div>
      <Header
        meta={data.meta}
        currentView={route.view}
        activeOccupationCode={lastOccupationCode}
        onNavigate={navigate}
      />

      {route.view === 'home' && (
        <HomePage site={data} onNavigate={navigate} onBrowseField={handleBrowseField} />
      )}

      {route.view === 'browse' && (
        <BrowsePage
          key={browseFieldFilter}
          site={data}
          initialFieldFilter={browseFieldFilter}
          onNavigate={navigate}
        />
      )}

      {route.view === 'profile' && (
        <CareerProfilePage site={data} occupationCode={route.occupationCode} onNavigate={navigate} />
      )}

      <Footer meta={data.meta} />
    </div>
  );
}
