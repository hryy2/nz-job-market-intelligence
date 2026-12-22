import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { loadListing, NO_FIELD, type ListingEntry } from '../data/api';
import { searchListing } from '../data/search';
import { spaLinkClick } from '../spaLink';

// Home search: the same title search Browse uses (data/search.ts). Matches are real links;
// Enter opens the first match, or Browse all when nothing matches. "/" focuses the box.
// The home page does not load occupations.json up front: it is fetched the first time the
// box gets focus (the same cached request Browse and the profile pages use).
export function HomeSearch({ count, onNavigate }: { count: number; onNavigate: (hash: string) => void }) {
  const [query, setQuery] = useState('');
  const [listing, setListing] = useState<ListingEntry[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requested = useRef(false);
  const requestListing = () => {
    if (requested.current) return;
    requested.current = true;
    loadListing().then(setListing, (e: unknown) => {
      requested.current = false;
      setLoadError(String(e instanceof Error ? e.message : e));
    });
  };
  const matches = useMemo(() => (listing && query.trim() ? searchListing(listing, query) : []), [listing, query]);
  const shown = matches.slice(0, 8);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!listing) return; // still loading: Enter would otherwise send every query to Browse
    onNavigate(shown.length > 0 ? `#/occupation/${shown[0].code}` : '#/browse');
  };

  return (
    <form className="hsearch" role="search" onSubmit={submit}>
      <label htmlFor="home-q" className="sr-only">
        Search occupations
      </label>
      <input
        id="home-q"
        ref={inputRef}
        className="hsearch__input"
        type="search"
        autoComplete="off"
        placeholder={`Search ${count} occupations: title, te reo Māori or related title`}
        value={query}
        onFocus={requestListing}
        onChange={(e) => setQuery(e.target.value)}
        aria-describedby="home-q-status"
      />
      <p id="home-q-status" className="sr-only" aria-live="polite">
        {query.trim() && listing ? `${matches.length} matches` : ''}
      </p>
      {query.trim() !== '' && (
        <div className="hsearch__results">
          {!listing ? (
            <p className="hsearch__none">{loadError ? `Could not load the occupation list: ${loadError}` : 'Loading occupations…'}</p>
          ) : shown.length === 0 ? (
            <p className="hsearch__none">
              No occupation title matches “{query.trim()}”.{' '}
              <a href="#/browse" className="lnk" onClick={spaLinkClick(onNavigate, '#/browse')}>
                Browse all {count} →
              </a>
            </p>
          ) : (
            <ul>
              {shown.map((o) => (
                <li key={o.code}>
                  <a href={`#/occupation/${o.code}`} onClick={spaLinkClick(onNavigate, `#/occupation/${o.code}`)}>
                    <span className="hsearch__t">{o.title_en}</span>
                    {o.title_mi && <span className="hsearch__mi">{o.title_mi}</span>}
                    <span className="hsearch__f">{o.field ? o.field.name : NO_FIELD}</span>
                  </a>
                </li>
              ))}
              {matches.length > shown.length && (
                <li className="hsearch__more">
                  {matches.length - shown.length} more {matches.length - shown.length === 1 ? 'match' : 'matches'}. Press Enter for the first, or{' '}
                  <a href="#/browse" className="lnk" onClick={spaLinkClick(onNavigate, '#/browse')}>
                    browse all
                  </a>
                  .
                </li>
              )}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}
