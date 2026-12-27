import { Fragment, useEffect, useMemo, useState } from 'react';
import type { SiteData } from '../App';
import { searchListing } from '../data/search';
import { PayDisclaimer } from '../components/PayDisclaimer';
import { SecInfo } from '../components/SecInfo';
import { spaLinkClick } from '../spaLink';
import {
  DIRECTION_ARROW,
  DIRECTION_TEXT,
  flatBandNote,
  formatNZDCompact,
  formatSignedPct,
  NO_FIELD,
  quarterLabel,
  type DemandMode,
  type ListingEntry,
} from '../data/api';

type BrowsePageProps = {
  site: SiteData;
  onNavigate: (hash: string) => void;
};

// Each mode keeps its own short label, so the five stay distinguishable in the column;
// the cell's title is the full rule from meta.demand_rules.
export const DEMAND_MODE_SHORT: Record<DemandMode, string> = {
  unit: 'Own ANZSCO group',
  unit_unpublished: 'Own group, no latest figure',
  unit_sparse: 'Major group: own group sparse',
  major_fallback: 'Major group: own group not published',
  none: 'No MBIE data',
};

// Short column labels; the full tier label is the cell's title and is listed in the legend.
const TIER_SHORT: Record<1 | 2 | 3, string> = {
  1: 'Verified',
  2: 'Model, index agrees',
  3: 'Model only',
};

// Rows shown at first and added per "Show more" (25, 2026-12-27; was 100). The table grows on the
// page itself, never in a fixed-height scroll box: that traps touch scrolling on phones and hides the
// page's length from its scroll bar.
const PAGE = 25;

// Ticked occupations for a comparison: at most two (CLAUDE.md: no comparisons of three or more).
// With two ticked, the other boxes are disabled rather than silently replacing the first pick,
// and the tray says so. Kept for the browser tab (sessionStorage), so Back from the comparison
// finds the same ticks.
const PICKS_KEY = 'browse-compare-picks';
function readPicks(valid: Set<string>): string[] {
  try {
    const v: unknown = JSON.parse(sessionStorage.getItem(PICKS_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((c): c is string => typeof c === 'string' && valid.has(c)).slice(0, 2) : [];
  } catch {
    return [];
  }
}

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
  label: string; // full statement of what is sorted on, shown under the controls
  short: string; // the option text
  key?: (o: ListingEntry) => number | null;
  desc?: boolean;
  tiebreak?: (o: ListingEntry) => number;
  noValue?: string; // divider text above the rows with no value
};

function sortSpecs(quarter: string): Record<SortId, SortSpec> {
  return {
    title: { label: 'Title, A to Z', short: 'Title, A to Z' },
    pay_lower: {
      label: "Starting pay: Tahatū's lower pay point, highest first",
      short: 'Starting pay, highest first',
      key: (o) => o.pay?.lower ?? null, desc: true,
      noValue: 'No pay published by Tahatū',
    },
    pay_upper: {
      label: "Top of range: Tahatū's upper pay point, highest first",
      short: 'Top of pay range, highest first',
      key: (o) => o.pay?.upper ?? null, desc: true,
      noValue: 'No pay published by Tahatū',
    },
    training: {
      label: "Quickest way in: lower end of Tahatū's training range, shortest first",
      short: 'Quickest way in, shortest first',
      key: (o) => o.training.min_years, tiebreak: (o) => o.training.max_years ?? 0,
      noValue: "'No specific training' in Tahatū: no duration given, so not ranked with the years",
    },
    yoy: {
      label: `Job ads: annual change for the occupation's own ANZSCO group, ${quarter}, highest first`,
      short: 'Job ads annual change, highest first',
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

export function BrowsePage({ site, onNavigate }: BrowsePageProps) {
  const { listing, meta } = site;
  const [search, setSearch] = useState('');
  const [fieldFilter, setFieldFilter] = useState('All fields');
  const [shown, setShown] = useState(PAGE);
  const [sortId, setSortId] = useState<SortId>('title');
  const byCode = useMemo(() => new Map(listing.map((o) => [o.code, o])), [listing]);
  const [picks, setPicks] = useState<string[]>(() => readPicks(new Set(byCode.keys())));
  useEffect(() => {
    try {
      sessionStorage.setItem(PICKS_KEY, JSON.stringify(picks));
    } catch {
      /* storage unavailable: the ticks just do not survive leaving the page */
    }
  }, [picks]);
  const full = picks.length === 2;
  const toggle = (code: string) =>
    setPicks((p) => (p.includes(code) ? p.filter((c) => c !== code) : p.length < 2 ? [...p, code] : p));
  const asOf = meta.data_as_of.fact_occupation_annual_change?.quarter;
  const specs = useMemo(() => sortSpecs(quarterLabel(asOf)), [asOf]);

  // One chip per Tahatū field (each occupation's one main field), with how many occupations it has.
  // Occupations with no field are counted only under All fields, and said so under the chips.
  const fieldChips = useMemo(() => {
    const byCode = new Map<string, { name: string; n: number }>();
    for (const o of listing) {
      if (!o.field) continue;
      const e = byCode.get(o.field.code) ?? { name: o.field.name, n: 0 };
      e.n += 1;
      byCode.set(o.field.code, e);
    }
    const fields = [...byCode.entries()].sort((a, b) => a[0].localeCompare(b[0])).map((e) => e[1]);
    return [{ name: 'All fields', n: listing.length }, ...fields];
  }, [listing]);
  const noField = listing.filter((o) => o.field === null).length;

  const rows = useMemo(() => {
    const inField = listing.filter(
      (o) => fieldFilter === 'All fields' || o.field?.name === fieldFilter
    );
    const found = search.trim() ? searchListing(inField, search) : [...inField].sort((a, b) => a.title_en.localeCompare(b.title_en));
    return applySort(found, specs[sortId]);
  }, [listing, fieldFilter, search, specs, sortId]);
  const titleLabel = search.trim() ? 'Best match to the filter text' : specs.title.short;
  const COLS = 7;

  return (
    <main style={{ paddingBottom: '84px' }}>
      <section className="bleed darkhead">
        <div className="page">
          <div className="eyebrow">
            Directory · {meta.counts.published} occupations
          </div>
          <h1 className="h1 sec__title">Every career, side by side</h1>
          <p className="lede">
            Every published Tahatū occupation, with its pay range and training time from Tahatū and
            the latest annual change in MBIE job advertising for its own ANZSCO group.
          </p>
        </div>
      </section>
      <section className="b-header bleed browse-head">
        <div className="page">
          <div className="sec-intro browse-intro">
            <div>
              <ul className="browse-keys">
                <li>
                  <strong>—</strong> is a missing figure, not a zero: Tahatū publishes no pay for the job, or MBIE
                  published no figure for its own ANZSCO group in {quarterLabel(asOf)}.
                </li>
                <li>{flatBandNote(meta)}</li>
                <li>The job-ads column is a rate of change on a year earlier, not a number of ads.</li>
              </ul>
            </div>
            <SecInfo
              rows={[
                { label: 'Source', value: 'Pay and training: Tahatū. Job ads: MBIE Jobs Online' },
                { label: 'Data', value: `${meta.counts.published} occupations; MBIE to ${quarterLabel(asOf)}` },
              ]}
            >
              <PayDisclaimer d={meta.pay_disclaimer} compact />
            </SecInfo>
          </div>

          <div className="browse-controls">
            <label htmlFor="browse-q" className="sr-only">
              Filter by title or alternative name
            </label>
            <input
              id="browse-q"
              type="search"
              className="browse-q"
              placeholder="Filter by title, te reo Māori, alternative title or code…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShown(PAGE);
              }}
            />
            <label htmlFor="browse-sort" className="browse-sort-label">
              Order
            </label>
            <select
              id="browse-sort"
              className="browse-sort"
              value={sortId}
              onChange={(e) => {
                setSortId(e.target.value as SortId);
                setShown(PAGE);
              }}
            >
              {(Object.keys(specs) as SortId[]).map((id) => (
                <option key={id} value={id}>
                  {id === 'title' ? titleLabel : specs[id].short}
                </option>
              ))}
            </select>
            {sortId !== 'title' && <p className="browse-sort-note">Sorted on {specs[sortId].label}</p>}
            {sortId === 'yoy' && (
              <p className="browse-sort-caveat" role="note">
                MBIE on its index: “{MBIE_AVI_CAVEAT.text}” (
                <a href={MBIE_AVI_CAVEAT.source} className="lnk">MBIE Jobs Online</a>, checked {MBIE_AVI_CAVEAT.checked})
              </p>
            )}
          </div>

          <div className="chip-row" role="group" aria-label="Filter by field">
            {fieldChips.map((chip) => (
              <button
                key={chip.name}
                type="button"
                className={`chip ${fieldFilter === chip.name ? 'on' : ''}`}
                aria-pressed={fieldFilter === chip.name}
                onClick={() => {
                  setFieldFilter(chip.name);
                  setShown(PAGE);
                }}
              >
                {chip.name} <span className="chip__n mono">{chip.n}</span>
              </button>
            ))}
          </div>
          {noField > 0 && (
            <p className="caption chip-note">
              {noField} occupations have no field in Tahatū; they are listed only under All fields.
            </p>
          )}
        </div>
      </section>

      <section className="bleed" style={{ paddingTop: '12px' }}>
        <div className="page">
          <details className="browse-legend">
            <summary>
              <span className="lnk">What each column means</span>
            </summary>
            <p className="prose-limit">
              <strong>—</strong> in <em>Job ads</em>: MBIE published no figure for the occupation's own ANZSCO
              group in {quarterLabel(asOf)}, or it has no own group. It is not zero growth, and no major-group
              figure stands in for it. MBIE on its index: “{MBIE_AVI_CAVEAT.text}” (
              <a href={MBIE_AVI_CAVEAT.source} className="lnk">MBIE Jobs Online</a>, checked {MBIE_AVI_CAVEAT.checked})
              <br />
              <strong>—</strong> in <em>Pay</em>: Tahatū publishes no pay for this job.
              Pay is Tahatū's yearly range, lowest to highest point; the smaller line is its middle band.
              <br />
              <em>Training</em> is Tahatū's own wording. <em>MBIE series</em>: which MBIE series the occupation's
              page charts ({(Object.keys(DEMAND_MODE_SHORT) as DemandMode[]).map((k) => `${DEMAND_MODE_SHORT[k]}: ${meta.demand_rules.modes[k]}`).join('; ')}).
              <br />
              <em>Mapping</em>: how this site matched the occupation to an ANZSCO group (
              {([1, 2, 3] as const).map((t) => `${TIER_SHORT[t]}: ${meta.mapping_tiers[String(t)]?.label}`).join('; ')}).
            </p>
          </details>
          <p className="caption pick-hint">Tick two occupations to compare them side by side.</p>
          <div className="browse-table-wrap">
            <table className="browse-table">
              <thead>
                <tr>
                  <th scope="col" className="pick-col">Compare</th>
                  <th scope="col">Career</th>
                  <th scope="col">Pay a year (Tahatū)</th>
                  <th scope="col">Training (Tahatū)</th>
                  <th scope="col">Job ads, annual change ({quarterLabel(asOf)})</th>
                  <th scope="col">MBIE series</th>
                  <th scope="col">Mapping</th>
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
                    <tr className={picks.includes(o.code) ? 'is-picked' : undefined}>
                      <td className="pick-col">
                        <label className="pick-hit">
                        <input
                          type="checkbox"
                          className="pick-box"
                          checked={picks.includes(o.code)}
                          disabled={full && !picks.includes(o.code)}
                          onChange={() => toggle(o.code)}
                          aria-label={`Compare ${o.title_en}`}
                          title={full && !picks.includes(o.code) ? 'Two are ticked already: untick one to pick this' : undefined}
                        />
                        </label>
                      </td>
                      <td>
                        <a
                          href={`#/occupation/${o.code}`}
                          className="tt lnk browse-row-link"
                          style={{ borderBottom: 0 }}
                          onClick={spaLinkClick(onNavigate, `#/occupation/${o.code}`)}
                        >
                          {o.title_en}
                        </a>
                        <span className="ts" title={o.field ? `Field in Tahatū: ${o.field.name}` : undefined}>
                          {[o.title_mi, o.code].filter(Boolean).join(' · ')}
                          {!o.field && !o.has_description
                            ? ' · no field or description in Tahatū'
                            : `${!o.field ? ` · ${NO_FIELD}` : ''}${!o.has_description ? ' · no description in Tahatū' : ''}`}
                        </span>
                        {/* No hover on touch screens: there the field gets its own line instead of a title. */}
                        {o.field && <span className="ts ts-field">{o.field.name}</span>}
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
                        {o.latest_annual_pct_change === null || o.demand_direction === null ? (
                          <span className="na">—</span>
                        ) : (
                          <span className={`dir dir--${o.demand_direction}`}>
                            {DIRECTION_ARROW[o.demand_direction]} {DIRECTION_TEXT[o.demand_direction]}{' '}
                            <span className="num">{formatSignedPct(o.latest_annual_pct_change)}</span>
                          </span>
                        )}
                      </td>
                      <td title={meta.demand_rules.modes[o.demand_mode]}>
                        {o.demand_mode === 'none' ? <span className="na">{DEMAND_MODE_SHORT.none}</span> : DEMAND_MODE_SHORT[o.demand_mode]}
                      </td>
                      <td title={meta.mapping_tiers[String(o.mapping_tier)]?.label}>{TIER_SHORT[o.mapping_tier]}</td>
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

      {picks.length > 0 && (
        <div className="pick-tray" role="region" aria-label="Occupations ticked to compare">
          <div className="page pick-tray__in">
            <ul className="pick-tray__list">
              {picks.map((c, i) => (
                <li key={c}>
                  <span className="cg-tag" aria-hidden="true">{i === 0 ? 'A' : 'B'}</span>
                  <span className="pick-tray__name" title={byCode.get(c)?.title_en}>{byCode.get(c)?.title_en ?? c}</span>
                  <button
                    type="button"
                    className="pick-tray__x"
                    aria-label={`Untick ${byCode.get(c)?.title_en ?? c}`}
                    onClick={() => toggle(c)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            <p className="pick-tray__rule">
              {full
                ? 'Two ticked, the most a comparison takes. Untick one to pick a different occupation.'
                : 'A comparison takes two occupations: tick one more row.'}
            </p>
            {full ? (
              <a
                className="btn pick-tray__go"
                href={`#/compare/${picks[0]}/${picks[1]}`}
                onClick={spaLinkClick(onNavigate, `#/compare/${picks[0]}/${picks[1]}`)}
              >
                Compare<span className="pick-tray__long"> these two</span> →
              </a>
            ) : (
              <button type="button" className="btn pick-tray__go" disabled>
                Pick one more
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
