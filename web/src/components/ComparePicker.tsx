import { useEffect, useRef, useState } from 'react';
import type { ListingEntry } from '../data/api';
import { OccupationSearch } from './OccupationSearch';

// Pick the other occupation for a comparison. One side is already fixed (the profile you came
// from, or the side of the comparison you keep); the pick fills `side` and goes straight to
// #/compare/<a>/<b>. No suggestions of whom to compare with: the site has no basis for saying
// which occupations are alike, so the list is only what the search matches.
//
// The fixed occupation (and, on the compare page, the one being replaced) shows in the results
// where it matches, but is not choosable, with its reason, so the address can never get two
// identical codes from here.
export function ComparePicker({
  id,
  listing,
  keep,
  side,
  blocked,
  title,
  onNavigate,
  onClose,
}: {
  id: string;
  listing: ListingEntry[];
  keep: ListingEntry;
  side: 'a' | 'b'; // which side the pick fills
  blocked: Record<string, string>;
  title: string;
  onNavigate: (hash: string) => void;
  onClose: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const href = (code: string) => (side === 'a' ? `#/compare/${code}/${keep.code}` : `#/compare/${keep.code}/${code}`);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="cpick" ref={box} role="group" aria-labelledby={`${id}-title`}>
      <div className="cpick__head">
        <p className="cpick__title" id={`${id}-title`}>
          {title}
        </p>
        <button type="button" className="btn btn--secondary btn--mono" onClick={onClose}>
          Cancel
        </button>
      </div>
      <OccupationSearch
        id={id}
        label="Search for the occupation to compare with"
        placeholder={`Search ${listing.length} occupations: title, te reo Māori, related title or code`}
        listing={listing}
        hrefFor={href}
        onNavigate={onNavigate}
        blocked={blocked}
        autoFocus
        className="cpick__search"
        more={(n) => `${n} more ${n === 1 ? 'match' : 'matches'}: type more of the title to narrow the list.`}
      />
    </div>
  );
}

// The profile page's way into a comparison: a button that opens the picker in place, with the
// profile's occupation fixed as A. Not a navigation item: comparing starts from one occupation.
export function CompareEntry({
  listing,
  self,
  onNavigate,
}: {
  listing: ListingEntry[];
  self: ListingEntry;
  onNavigate: (hash: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) btn.current?.focus();
    wasOpen.current = open;
  }, [open]);

  if (!open) {
    return (
      <div className="centry">
        <button ref={btn} type="button" className="btn btn--secondary" aria-expanded="false" onClick={() => setOpen(true)}>
          Compare with another occupation
        </button>
      </div>
    );
  }
  return (
    <div className="centry">
      <ComparePicker
        id="cmp-entry-q"
        listing={listing}
        keep={self}
        side="b"
        blocked={{ [self.code]: 'This occupation: pick a different one' }}
        title={`Compare ${self.title_en} with`}
        onNavigate={onNavigate}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}
