import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header, type RouteView } from './components/Header';
import { ANALYSIS_SECTIONS, AnalysisPage, SECTION_ALIASES, type AnalysisSection } from './pages/AnalysisPage';
import { BrowsePage } from './pages/BrowsePage';
import { CareerProfilePage } from './pages/CareerProfilePage';
import { ComparePage } from './pages/ComparePage';
import { HomePage } from './pages/HomePage';
import { loadListing, loadMeta, useAsync, type Async, type ListingEntry, type Meta } from './data/api';

// MatchSkillsPage.tsx is out of scope (CLAUDE.md 暂不做) and is not routed.

type ParsedRoute = { view: RouteView; occupationCode: string | null; section: AnalysisSection | null; codes?: string[] };

// Analysis sections that left the page, and where their links go now, so no old link is dead.
// 06 fields (removed 2026-12-23): Browse has the same fields as filter chips, with their counts.
const SECTION_MOVED: Record<string, string> = { fields: '#/browse' };

// Rewrites the address in place (no history entry, no hashchange) when it names a moved section.
function resolveMoved(): string {
  const m = window.location.hash.match(/^#\/analysis\/([^/?#]+)/);
  const to = m ? SECTION_MOVED[m[1]] : undefined;
  if (to) history.replaceState(null, '', to);
  return window.location.hash;
}

function parseHash(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#/, '') || '/';
  if (cleaned.startsWith('/browse')) return { view: 'browse', occupationCode: null, section: null };
  if (cleaned.startsWith('/analysis')) {
    const raw = cleaned.replace(/^\/analysis\/?/, '').split(/[/?#]/)[0];
    const id = SECTION_ALIASES[raw] ?? raw;
    const section = (ANALYSIS_SECTIONS as readonly string[]).includes(id) ? (id as AnalysisSection) : null;
    return { view: 'analysis', occupationCode: null, section };
  }
  if (cleaned === '/compare' || cleaned.startsWith('/compare/')) {
    // #/compare/<a>/<b>: the codes are checked by ComparePage (published, two, different)
    const codes = cleaned.replace(/^\/compare\/?/, '').split(/[?#]/)[0].split('/').filter(Boolean);
    return { view: 'compare', occupationCode: null, section: null, codes };
  }
  if (cleaned.startsWith('/occupation/')) {
    const code = cleaned.replace('/occupation/', '').split(/[/?#]/)[0];
    return { view: 'profile', occupationCode: code || null, section: null };
  }
  return { view: 'home', occupationCode: null, section: null };
}

export type NavOpts = { replace?: boolean };

export type SiteData = { meta: Meta; listing: ListingEntry[] };

function LoadState({ state, what }: { state: Async<unknown>; what: string }) {
  return (
    <main className="page" style={{ padding: '64px 0' }}>
      {state.status === 'loading' ? (
        <p className="lede">Loading…</p>
      ) : (
        <div className="callout-terra" role="alert">
          <b>Could not load {what}.</b> {state.status === 'error' ? state.error : ''}
        </div>
      )}
    </main>
  );
}

// Browse, profile and analysis pages need all 853 occupations (occupations.json); the home
// page does not, so the listing is loaded here, only when one of those pages is shown.
function WithListing({ meta, children }: { meta: Meta; children: (site: SiteData) => React.ReactNode }) {
  const listing = useAsync(loadListing, []);
  if (listing.status !== 'ok') return <LoadState state={listing} what="the occupation list" />;
  return <>{children({ meta, listing: listing.data })}</>;
}

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() => parseHash(resolveMoved()));
  const [lastOccupationCode, setLastOccupationCode] = useState<string | null>(route.occupationCode);
  const site = useAsync<Meta>(loadMeta, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash(resolveMoved());
      setRoute(next);
      if (next.view === 'profile') setLastOccupationCode(next.occupationCode);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // replace: rewrite the address without a history entry and without scrolling (the compare
  // page's swap, so swapping back and forth does not fill the history). Everything else pushes.
  const navigate = (hash: string, opts?: NavOpts) => {
    if (opts?.replace) {
      history.replaceState(null, '', hash);
      setRoute(parseHash(hash));
      return;
    }
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      setRoute(parseHash(hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  if (site.status !== 'ok') return <LoadState state={site} what="the data" />;
  const meta = site.data;

  return (
    <div>
      <Header
        meta={meta}
        currentView={route.view}
        activeOccupationCode={lastOccupationCode}
        onNavigate={navigate}
      />

      {route.view === 'home' && <HomePage meta={meta} onNavigate={navigate} />}

      {route.view === 'analysis' && (
        <WithListing meta={meta}>
          {(data) => (
            <AnalysisPage site={data} section={route.section} onNavigate={navigate} />
          )}
        </WithListing>
      )}

      {route.view === 'browse' && (
        <WithListing meta={meta}>
          {(data) => (
            <BrowsePage site={data} onNavigate={navigate} />
          )}
        </WithListing>
      )}

      {route.view === 'profile' && (
        <WithListing meta={meta}>
          {(data) => <CareerProfilePage site={data} occupationCode={route.occupationCode} onNavigate={navigate} />}
        </WithListing>
      )}

      {route.view === 'compare' && (
        <WithListing meta={meta}>
          {(data) => <ComparePage site={data} codes={route.codes ?? []} onNavigate={navigate} />}
        </WithListing>
      )}

      <Footer meta={meta} />
    </div>
  );
}
