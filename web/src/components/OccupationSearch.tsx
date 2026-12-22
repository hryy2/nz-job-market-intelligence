import type { FormEvent, ReactNode } from 'react';
import { useMemo, useState, forwardRef } from 'react';
import { NO_FIELD, type ListingEntry } from '../data/api';
import { searchListing } from '../data/search';
import { spaLinkClick } from '../spaLink';

// The one occupation search box with a result list: the home page's (HomeSearch) and the
// compare pickers (ComparePicker). Matching is searchListing() from data/search.ts, the same
// function Browse filters with: title, te reo Māori title, related title, code.
//
// `blocked` rows are listed where they match but are not links and cannot be chosen
// (Enter skips them too), each with its reason, so a pick that is not allowed is stopped
// in the list itself, before any navigation.
export type OccupationSearchProps = {
  id: string;
  label: string; // screen-reader label for the box
  placeholder: string;
  listing: ListingEntry[] | null; // null while loading
  loadError?: string | null;
  hrefFor: (code: string) => string;
  onNavigate: (hash: string) => void;
  blocked?: Record<string, string>;
  onFocus?: () => void;
  onEnterNoMatch?: () => void; // Enter with no choosable match (home: go to Browse)
  noMatch?: ReactNode; // after "No occupation title matches …"
  more?: (n: number) => ReactNode; // the line under the list when there are more matches
  autoFocus?: boolean;
  className?: string;
};

const SHOWN = 8;

export const OccupationSearch = forwardRef<HTMLInputElement, OccupationSearchProps>(function OccupationSearch(
  { id, label, placeholder, listing, loadError, hrefFor, onNavigate, blocked = {}, onFocus, onEnterNoMatch, noMatch, more, autoFocus, className = '' },
  ref
) {
  const [query, setQuery] = useState('');
  const matches = useMemo(() => (listing && query.trim() ? searchListing(listing, query) : []), [listing, query]);
  const shown = matches.slice(0, SHOWN);
  const firstOpen = shown.find((o) => !(o.code in blocked));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!listing) return; // still loading: Enter would otherwise act on an empty list
    if (firstOpen) onNavigate(hrefFor(firstOpen.code));
    else if (onEnterNoMatch) onEnterNoMatch();
  };

  const extra = matches.length - shown.length;
  return (
    <form className={`hsearch ${className}`} role="search" onSubmit={submit}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        className="hsearch__input"
        type="search"
        autoComplete="off"
        placeholder={placeholder}
        value={query}
        autoFocus={autoFocus}
        onFocus={onFocus}
        onChange={(e) => setQuery(e.target.value)}
        aria-describedby={`${id}-status`}
      />
      <p id={`${id}-status`} className="sr-only" aria-live="polite">
        {query.trim() && listing ? `${matches.length} matches` : ''}
      </p>
      {query.trim() !== '' && (
        <div className="hsearch__results">
          {!listing ? (
            <p className="hsearch__none">{loadError ? `Could not load the occupation list: ${loadError}` : 'Loading occupations…'}</p>
          ) : shown.length === 0 ? (
            <p className="hsearch__none">
              No occupation title matches “{query.trim()}”.{noMatch && <> {noMatch}</>}
            </p>
          ) : (
            <ul>
              {shown.map((o) =>
                o.code in blocked ? (
                  <li key={o.code}>
                    <div className="hsearch__blocked" aria-disabled="true">
                      <span className="hsearch__t">{o.title_en}</span>
                      {o.title_mi && <span className="hsearch__mi">{o.title_mi}</span>}
                      <span className="hsearch__f">{blocked[o.code]}</span>
                    </div>
                  </li>
                ) : (
                  <li key={o.code}>
                    <a href={hrefFor(o.code)} onClick={spaLinkClick(onNavigate, hrefFor(o.code))}>
                      <span className="hsearch__t">{o.title_en}</span>
                      {o.title_mi && <span className="hsearch__mi">{o.title_mi}</span>}
                      <span className="hsearch__f">{o.field ? o.field.name : NO_FIELD}</span>
                    </a>
                  </li>
                )
              )}
              {extra > 0 && more && <li className="hsearch__more">{more(extra)}</li>}
            </ul>
          )}
        </div>
      )}
    </form>
  );
});
