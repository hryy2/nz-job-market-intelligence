import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { NO_FIELD, type ListingEntry } from '../data/api';
import { searchListing } from '../data/search';
import { spaLinkClick } from '../spaLink';

// Home search: the same title search Browse uses (data/search.ts). Matches are real links;
// Enter opens the first match, or Browse all when nothing matches. "/" focuses the box.
export function HomeSearch({ listing, onNavigate }: { listing: ListingEntry[]; onNavigate: (hash: string) => void }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const matches = useMemo(() => (query.trim() ? searchListing(listing, query) : []), [listing, query]);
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
        placeholder={`Search ${listing.length} occupations: title, te reo Māori or related title`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-describedby="home-q-status"
      />
      <p id="home-q-status" className="sr-only" aria-live="polite">
        {query.trim() ? `${matches.length} matches` : ''}
      </p>
      {query.trim() !== '' && (
        <div className="hsearch__results">
          {shown.length === 0 ? (
            <p className="hsearch__none">
              No occupation title matches “{query.trim()}”.{' '}
              <a href="#/browse" className="lnk" onClick={spaLinkClick(onNavigate, '#/browse')}>
                Browse all {listing.length} →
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
