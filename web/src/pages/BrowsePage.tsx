import { Fragment, useMemo, useState } from 'react';
import type { SiteData } from '../App';
import { searchListing } from '../components/CosmicHero';
import { formatNZDCompact, formatSignedPct, NO_FIELD, quarterLabel, type DemandMode, type ListingEntry } from '../data/api';

type BrowsePageProps = {
  site: SiteData;
  initialFieldFilter?: string;
  onNavigate: (hash: string) => void;
};

export const DEMAND_MODE_SHORT: Record<DemandMode, string> = {
  unit: 'Own ANZSCO group',
  unit_unpublished: 'Own group, stops before latest quarter',
  unit_sparse: 'Major group only',
  major_fallback: 'Major group only',
  none: 'No MBIE data',
};

const PAGE = 100;

// Verbatim from MBIE; do not paraphrase (CLAUDE.md: 不替来源说话). Shown next to the
// job-ads sort, whose top rows are often groups with few ads.
const MBIE_AVI_CAVEAT = {
  text: 'Comparisons using the AVI can be distorted by small numbers of online job advertisements.',
  source:
    'https://www.mbie.govt.nz/business-and-employment/employment-and-skills/labour-market-reports-data-and-analysis/jobs-online',
  checked: '2026-12-16',
};

// Every sort says what it sorts on. Rows with no value (key null) are never
// treated as 0: they go after all valued rows, under their own divider.
type SortId = 'title' | 'pay_lower' | 'pay_upper' | 'training' | 'yoy';
type SortSpec = {
  label: string;
  key?: (o: ListingEntry) => number | null;
  desc?: boolean;
  tiebreak?: (o: ListingEntry) => number;
  noValue?: string; // divider text above the rows with no value
};

function sortSpecs(quarter: string): Record<SortId, SortSpec> {
  return {
    title: { label: 'Title, A to Z' },
    pay_lower: {
      label: "Starting pay: Tahatū's lower pay point, highest first",
      key: (o) => o.pay?.lower ?? null, desc: true,
      noValue: 'No pay published by Tahatū',
    },
    pay_upper: {
      label: "Top of range: Tahatū's upper pay point, highest first",
      key: (o) => o.pay?.upper ?? null, desc: true,
      noValue: 'No pay published by Tahatū',
    },
    training: {
      label: "Training: lower end of Tahatū's range, shortest first",
      key: (o) => o.training.min_years, tiebreak: (o) => o.training.max_years ?? 0,
      noValue: "'No specific training' in Tahatū: no duration given, so not ranked with the years",
    },
    yoy: {
      label: `Job ads: annual change for the occupation's own ANZSCO group, ${quarter}, highest first`,
      key: (o) => o.latest_annual_pct_change, desc: true,
      noValue: `No MBIE figure for the occupation's own group in ${quarter}: not zero, not ranked`,
    },
  };
}

function applySort(rows: ListingEntry[], spec: SortSpec): { rows: ListingEntry[]; firstNoValue: number } {
  const { key } = spec;
  if (!key) return { rows, firstNoValue: -1 };
  const valued = rows.filter((o) => key(o) !== null);
  const missing = rows.filter((o) => key(o) === null);
  const sign = spec.desc ? -1 : 1;
  valued.sort(
    (a, b) =>
      sign * ((key(a) as number) - (key(b) as number)) ||
      (spec.tiebreak ? spec.tiebreak(a) - spec.tiebreak(b) : 0) ||
      a.title_en.localeCompare(b.title_en)
  );
  missing.sort((a, b) => a.title_en.localeCompare(b.title_en));
  return { rows: [...valued, ...missing], firstNoValue: missing.length ? valued.length : -1 };
}

export function BrowsePage({ site, initialFieldFilter = 'all', onNavigate }: BrowsePageProps) {
  const { listing, meta } = site;
  const [search, setSearch] = useState('');
  const [fieldFilter, setFieldFilter] = useState(initialFieldFilter === 'all' ? 'All fields' : initialFieldFilter);
  const [shown, setShown] = useState(PAGE);
  const [sortId, setSortId] = useState<SortId>('title');
  const asOf = meta.data_as_of.fact_occupation_annual_change?.quarter;
  const specs = useMemo(() => sortSpecs(quarterLabel(asOf)), [asOf]);

  const fieldChips = useMemo(() => {
    const names = new Map<string, string>();
    for (const o of listing) if (o.field) names.set(o.field.code, o.field.name);
    return ['All fields', ...[...names.entries()].sort((a, b) => a[0].localeCompare(b[0])).map((e) => e[1])];
  }, [listing]);

  const rows = useMemo(() => {
    const inField = listing.filter(
      (o) => fieldFilter === 'All fields' || o.field?.name === fieldFilter
    );
    const found = search.trim() ? searchListing(inField, search) : [...inField].sort((a, b) => a.title_en.localeCompare(b.title_en));
    return applySort(found, specs[sortId]);
  }, [listing, fieldFilter, search, specs, sortId]);
  const titleLabel = search.trim() ? 'Best match to the filter text' : specs.title.label;
  const COLS = 6;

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
            Every published Tahatū occupation, with its pay range and training time from Tahatū and
            the latest annual change in MBIE job advertising for its own ANZSCO group.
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

          <div style={{ marginTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <label htmlFor="browse-sort" style={{ fontSize: '14px', color: 'var(--ink-3)' }}>
              Order
            </label>
            <select
              id="browse-sort"
              value={sortId}
              onChange={(e) => {
                setSortId(e.target.value as SortId);
                setShown(PAGE);
              }}
              style={{ height: '40px', padding: '0 10px', border: '1.5px solid var(--navy)', borderRadius: '4px', background: '#fff', maxWidth: '100%' }}
            >
              {(Object.keys(specs) as SortId[]).map((id) => (
                <option key={id} value={id}>
                  {id === 'title' ? titleLabel : specs[id].label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="bleed" style={{ paddingTop: '28px' }}>
        <div className="page">
          <p style={{ margin: '0 0 12px', fontSize: '13.5px', color: 'var(--ink-3)' }} className="prose-limit">
            <strong>—</strong> in <em>Job ads</em>: MBIE published no figure for the occupation's own ANZSCO
            group in {quarterLabel(asOf)}, or it has no own group. It is not zero growth, and no major-group
            figure stands in for it. MBIE on its index: “{MBIE_AVI_CAVEAT.text}” (
            <a href={MBIE_AVI_CAVEAT.source} className="lnk">MBIE Jobs Online</a>, checked {MBIE_AVI_CAVEAT.checked})
            <br />
            <strong>—</strong> in <em>Pay</em>: Tahatū publishes no pay for this job.
            Pay is Tahatū's yearly range, lowest to highest point.
          </p>
          <div className="browse-table-wrap">
            <table className="browse-table">
              <thead>
                <tr>
                  <th scope="col">Career</th>
                  <th scope="col">Pay a year (Tahatū)</th>
                  <th scope="col">Training (Tahatū)</th>
                  <th scope="col">Job ads, annual change ({quarterLabel(asOf)})</th>
                  <th scope="col">MBIE demand series</th>
                  <th scope="col">ANZSCO mapping</th>
                </tr>
              </thead>
              <tbody>
                {rows.rows.length === 0 ? (
                  <tr>
                    <td colSpan={COLS} style={{ padding: '24px 14px', color: 'var(--ink-4)' }}>
                      No occupations match this filter.
                    </td>
                  </tr>
                ) : (
                  rows.rows.slice(0, shown).map((o, i) => (
                    <Fragment key={o.code}>
                    {i === rows.firstNoValue && (
                      <tr className="browse-divider">
                        <td colSpan={COLS} style={{ padding: '14px', fontSize: '13.5px', color: 'var(--ink-3)', background: 'var(--paper-2, #f4f4f0)' }}>
                          {specs[sortId].noValue}
                        </td>
                      </tr>
                    )}
                    <tr>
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
                          {[o.title_mi, o.code, o.field?.name ?? NO_FIELD].filter(Boolean).join(' · ')}
                          {!o.has_description && ' · no description in Tahatū'}
                        </span>
                      </td>
                      <td>
                        {o.pay ? (
                          <>
                            {formatNZDCompact(o.pay.lower)} – {formatNZDCompact(o.pay.upper)}
                            <span className="ts">
                              middle {formatNZDCompact(o.pay.mid_lower)} – {formatNZDCompact(o.pay.mid_upper)}
                            </span>
                          </>
                        ) : (
                          <span className="na">—</span>
                        )}
                      </td>
                      <td>{o.training.text}</td>
                      <td>
                        {o.latest_annual_pct_change === null ? (
                          <span className="na">—</span>
                        ) : (
                          formatSignedPct(o.latest_annual_pct_change)
                        )}
                      </td>
                      <td>{o.demand_mode === 'none' ? <span className="na">{DEMAND_MODE_SHORT.none}</span> : DEMAND_MODE_SHORT[o.demand_mode]}</td>
                      <td>{meta.mapping_tiers[String(o.mapping_tier)]?.label}</td>
                    </tr>
                    </Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '18px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', color: 'var(--ink-3)' }}>
              Showing {Math.min(shown, rows.rows.length)} of {rows.rows.length}
              {rows.rows.length !== listing.length ? ` (${listing.length} in total)` : ''}
            </span>
            {shown < rows.rows.length && (
              <button type="button" className="btn" onClick={() => setShown((s) => s + PAGE)}>
                Show {Math.min(PAGE, rows.rows.length - shown)} more
              </button>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
