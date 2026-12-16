import { useMemo, useState } from 'react';
import type { SiteData } from '../App';
import { searchListing } from '../components/CosmicHero';
import { quarterLabel, type DemandMode } from '../data/api';

type BrowsePageProps = {
  site: SiteData;
  initialFieldFilter?: string;
  onNavigate: (hash: string) => void;
};

// occupations.json carries no pay figures or demand numbers (those are in the
// per-occupation files), so this table shows what the listing does carry.
export const DEMAND_MODE_SHORT: Record<DemandMode, string> = {
  unit: 'Own ANZSCO group',
  unit_unpublished: 'Own group, stops before latest quarter',
  unit_sparse: 'Major group only',
  major_fallback: 'Major group only',
  none: 'No MBIE data',
};

const PAGE = 100;

export function BrowsePage({ site, initialFieldFilter = 'all', onNavigate }: BrowsePageProps) {
  const { listing, meta } = site;
  const [search, setSearch] = useState('');
  const [fieldFilter, setFieldFilter] = useState(initialFieldFilter === 'all' ? 'All fields' : initialFieldFilter);
  const [shown, setShown] = useState(PAGE);

  const fieldChips = useMemo(() => {
    const names = new Map<string, string>();
    for (const o of listing) for (const g of o.tahatu_groups) names.set(g.code, g.name);
    return ['All fields', ...[...names.entries()].sort((a, b) => a[0].localeCompare(b[0])).map((e) => e[1])];
  }, [listing]);

  const rows = useMemo(() => {
    const inField = listing.filter(
      (o) => fieldFilter === 'All fields' || o.tahatu_groups.some((g) => g.name === fieldFilter)
    );
    const found = search.trim() ? searchListing(inField, search) : [...inField].sort((a, b) => a.title_en.localeCompare(b.title_en));
    return found;
  }, [listing, fieldFilter, search]);

  const asOf = meta.data_as_of.fact_occupation_annual_change?.quarter;

  return (
    <main style={{ paddingBottom: '84px' }}>
      <section className="b-header bleed">
        <div className="page">
          <div className="eyebrow">
            Directory · {meta.counts.published} occupations · MBIE data to {quarterLabel(asOf)}
          </div>
          <h1 className="h1" style={{ marginTop: '10px', fontSize: 'clamp(34px, 4.5vw, 44px)' }}>
            Every career, side by side
          </h1>
          <p className="lede" style={{ marginTop: '10px' }}>
            Every published Tahatū occupation, with whether pay is published and what kind of MBIE
            demand series its page can show.
          </p>

          <div style={{ marginTop: '22px' }}>
            <label htmlFor="browse-q" className="sr-only">
              Filter by title or alternative name
            </label>
            <input
              id="browse-q"
              type="search"
              placeholder="Filter by title, te reo Māori, alternative title or code…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShown(PAGE);
              }}
              style={{
                width: '100%',
                maxWidth: '420px',
                height: '44px',
                padding: '0 14px',
                border: '1.5px solid var(--navy)',
                borderRadius: '4px',
                background: '#fff',
              }}
            />
          </div>

          <div style={{ marginTop: '16px' }} role="group" aria-label="Filter by field">
            {fieldChips.map((chip) => (
              <button
                key={chip}
                type="button"
                className={`chip ${fieldFilter === chip ? 'on' : ''}`}
                onClick={() => {
                  setFieldFilter(chip);
                  setShown(PAGE);
                }}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="bleed" style={{ paddingTop: '28px' }}>
        <div className="page">
          <div className="browse-table-wrap">
            <table className="browse-table">
              <thead>
                <tr>
                  <th scope="col">Career</th>
                  <th scope="col">Pay published</th>
                  <th scope="col">MBIE demand series</th>
                  <th scope="col">ANZSCO mapping</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ padding: '24px 14px', color: 'var(--ink-4)' }}>
                      No occupations match this filter.
                    </td>
                  </tr>
                ) : (
                  rows.slice(0, shown).map((o) => (
                    <tr key={o.code}>
                      <td>
                        <a
                          href={`#/occupation/${o.code}`}
                          className="tt lnk"
                          style={{ borderBottom: 0 }}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`#/occupation/${o.code}`);
                          }}
                        >
                          {o.title_en}
                        </a>
                        <span className="ts">
                          {[o.title_mi, o.code, o.tahatu_groups.map((g) => g.name).join(', ')].filter(Boolean).join(' · ')}
                          {!o.has_description && ' · no description in Tahatū'}
                        </span>
                      </td>
                      <td>{o.has_pay ? 'Yes' : <span className="na">No</span>}</td>
                      <td>{o.demand_mode === 'none' ? <span className="na">{DEMAND_MODE_SHORT.none}</span> : DEMAND_MODE_SHORT[o.demand_mode]}</td>
                      <td>{meta.mapping_tiers[String(o.mapping_tier)]?.label}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', color: 'var(--ink-3)' }}>
              Showing {Math.min(shown, rows.length)} of {rows.length}
              {rows.length !== listing.length ? ` (${listing.length} in total)` : ''}
            </span>
            {shown < rows.length && (
              <button type="button" className="btn" onClick={() => setShown((s) => s + PAGE)}>
                Show {Math.min(PAGE, rows.length - shown)} more
              </button>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
