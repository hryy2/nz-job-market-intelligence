import { useEffect, useRef, useState } from 'react';
import { loadListing, type ListingEntry } from '../data/api';
import { spaLinkClick } from '../spaLink';
import { OccupationSearch } from './OccupationSearch';

// Home search: the shared OccupationSearch (the same title search Browse uses, data/search.ts).
// Matches are real links; Enter opens the first match, or Browse all when nothing matches.
// "/" focuses the box. The box asks for occupations.json the first time it gets focus. The
// home page's pay story loads the same file on arrival (one cached request, shared with Browse
// and the profile pages), so usually it is already here by then.
export function HomeSearch({ count, onNavigate }: { count: number; onNavigate: (hash: string) => void }) {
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

  const browse = (text: string) => (
    <a href="#/browse" className="lnk" onClick={spaLinkClick(onNavigate, '#/browse')}>
      {text}
    </a>
  );

  return (
    <OccupationSearch
      ref={inputRef}
      id="home-q"
      label="Search occupations"
      placeholder={`Search ${count} occupations: title, te reo Māori or related title`}
      listing={listing}
      loadError={loadError}
      hrefFor={(c) => `#/occupation/${c}`}
      onNavigate={onNavigate}
      onFocus={requestListing}
      onEnterNoMatch={() => onNavigate('#/browse')}
      noMatch={browse(`Browse all ${count} →`)}
      more={(n) => (
        <>
          {n} more {n === 1 ? 'match' : 'matches'}. Press Enter for the first, or {browse('browse all')}.
        </>
      )}
    />
  );
}
