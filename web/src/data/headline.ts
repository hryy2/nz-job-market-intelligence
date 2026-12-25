// Figures quoted on the home page, and the checks that tie each one to the analysis
// section it links to (CLAUDE.md 每个数字都要能追到出处).
//
// Pay and training figures are computed in build_data.py into meta.headline; the analysis
// page and the home page's pay story (both of which load occupations.json to draw 01's and
// 02's rows) recompute them with the code that draws those rows and, if any differs, say so
// on the page and log both values (checkHeadline / verifyHeadline). The same verifyHeadline
// also runs at build time: build_data.py calls web/scripts/check-headline.mjs, which loads this
// file through Vite's module runner and stops the build on a mismatch. Major-group
// change is read from demand/major.json by majorChanges(), the same function section 03 draws
// its bars from; industryChanges() is the same rule for section 05's ten industries.
//
// Invariants (each group ends on meta's quarter, the five demand modes cover every published
// occupation) are asserted in build_data.py. Here a broken one returns null and the caller
// draws nothing: render code never throws (CLAUDE.md), which would blank the page.
import type { DemandMode, IndustryDemand, ListingEntry, MajorDemand, MajorPoint, Meta, SkillDemand } from './api';
import { fiveNumbers, nearestRank, payValue } from '../components/PayByField';

// index: the latest index level (Dec 2010 = 100), so index − 100 is the % change since Dec 2010.
export type MajorChange = { code: string; name: string; pct: number | null; index: number | null; quarter: string };

// Latest-quarter annual % change per major group, ranked by that change rate
// (never by index level: CLAUDE.md hard constraint 1). yoy_pct is calculated by our ETL
// from MBIE's index. Every group must end on the quarter meta.json says the index data
// runs to, or the home page would quote a different quarter from the one it labels.
export function majorChanges(major: MajorDemand, asOfQuarter: string | undefined): MajorChange[] | null {
  return latestChanges(
    Object.entries(major.groups).map(([code, g]) => ({ code, name: g.name, series: g.series })),
    asOfQuarter
  );
}

// 03-04's lead: the national total's latest annual change (MBIE's own all-jobs series,
// dim_value TotalsIndex, never a sum of the eight groups; yoy calculated by our ETL), and how
// many groups are above, below or equal to it, counted from the data each time. null (the
// sentence is left out) if it does not end on meta's quarter or a figure is missing;
// build_data.py asserts neither happens and that above + below + equal is 8.
export type NationalComparison = { pct: number; above: number; below: number; equal: number; groups: number };
export function nationalComparison(major: MajorDemand, rows: MajorChange[], asOfQuarter: string | undefined): NationalComparison | null {
  const s = major.national_total.series;
  const last = s[s.length - 1];
  if (!last || last.quarter !== asOfQuarter || last.yoy_pct === null) return null;
  if (rows.length === 0 || rows.some((r) => r.pct === null || r.quarter !== asOfQuarter)) return null;
  const pct = last.yoy_pct;
  const vals = rows.map((r) => r.pct as number);
  return {
    pct,
    above: vals.filter((v) => v > pct).length,
    below: vals.filter((v) => v < pct).length,
    equal: vals.filter((v) => v === pct).length,
    groups: vals.length,
  };
}

// Section 05: the ten MBIE industry series, by the same rule as 03.
export function industryChanges(ind: IndustryDemand, asOfQuarter: string | undefined): MajorChange[] | null {
  return latestChanges(
    ind.industries.map((i) => ({ code: i.name, name: i.name, series: i.series })),
    asOfQuarter
  );
}

// Section 06: MBIE's five skill levels, by the same rule (names are the codes: KEYBB spelling).
export function skillChanges(sk: SkillDemand, asOfQuarter: string | undefined): MajorChange[] | null {
  return latestChanges(
    sk.levels.map((l) => ({ code: l.name, name: l.name, series: l.series })),
    asOfQuarter
  );
}

function latestChanges(
  groups: { code: string; name: string; series: MajorPoint[] }[],
  asOfQuarter: string | undefined
): MajorChange[] | null {
  const rows = groups.map((g) => {
    const last = g.series[g.series.length - 1];
    return { code: g.code, name: g.name, pct: last.yoy_pct, index: last.index_value, quarter: last.quarter };
  });
  if (rows.some((r) => r.quarter !== asOfQuarter)) return null;
  return rows.sort((a, b) => (b.pct ?? -Infinity) - (a.pct ?? -Infinity));
}

// Pay and training figures from the listing, as 01 and 02 compute them, against meta.headline.
// Two independent implementations (build_data.py and this frontend) checking each other. It runs
// twice: at build time (web/scripts/check-headline.mjs, exit 1 and nothing written) and here at
// render time, which covers data replaced after the build. At render time a mismatch does not
// throw: it is returned, per section, for the page to show 'These figures could not be
// verified', and both values go to console.error.
export type HeadlineCheck = { pay: string[]; training: string[] };
export function checkHeadline(
  meta: Meta,
  pay: { n: number; median: number; p05: number; p95: number; inRange: number },
  training: { drawn: number; rho: number }
): HeadlineCheck {
  const h = meta.headline;
  const out: HeadlineCheck = { pay: [], training: [] };
  // values: this page's (frontend) first, then meta.headline's (build_data.py)
  if (pay.n !== h.pay.n) out.pay.push(`pay n ${pay.n} vs ${h.pay.n}`);
  if (pay.median !== h.pay.median) out.pay.push(`pay median ${pay.median} vs ${h.pay.median}`);
  if (pay.p05 !== h.pay.p05) out.pay.push(`pay 5th percentile ${pay.p05} vs ${h.pay.p05}`);
  if (pay.p95 !== h.pay.p95) out.pay.push(`pay 95th percentile ${pay.p95} vs ${h.pay.p95}`);
  if (pay.inRange !== h.pay.in_p05_p95) out.pay.push(`pay in 5th-95th ${pay.inRange} vs ${h.pay.in_p05_p95}`);
  if (training.drawn !== h.pay_training_rho.n) out.training.push(`training n ${training.drawn} vs ${h.pay_training_rho.n}`);
  if (!(Math.abs(training.rho - h.pay_training_rho.rho) <= 1e-9)) out.training.push(`rho ${training.rho} vs ${h.pay_training_rho.rho}`);
  const bad = [...out.pay, ...out.training];
  if (bad.length) {
    console.error(`Home figures differ between the analysis page (frontend) and meta.headline (build_data.py): ${bad.join('; ')}`);
  }
  return out;
}

// checkHeadline with the pay figures computed from the listing the way 01 computes them.
// Used by the analysis page (01, 02) and the home page's pay story, which quotes
// meta.headline in its text and draws 01's and 02's rows from the listing.
export function verifyHeadline(meta: Meta, listing: ListingEntry[], training: { drawn: number; rho: number }): HeadlineCheck {
  const sorted = listing.filter((o) => o.pay_mid_band_midpoint !== null).map(payValue).sort((a, b) => a - b);
  const p05 = nearestRank(sorted, 0.05);
  const p95 = nearestRank(sorted, 0.95);
  return checkHeadline(
    meta,
    {
      n: sorted.length,
      median: fiveNumbers(sorted)?.[2] ?? NaN,
      p05,
      p95,
      inRange: sorted.filter((v) => v >= p05 && v <= p95).length,
    },
    training
  );
}

// Section 07's counts (meta.demand_modes) must cover every published occupation.
const MODES: DemandMode[] = ['unit', 'unit_unpublished', 'unit_sparse', 'major_fallback', 'none'];
export function demandModeCounts(meta: Meta): Record<DemandMode, number> | null {
  const out = Object.fromEntries(MODES.map((m) => [m, meta.demand_modes[m] ?? 0])) as Record<DemandMode, number>;
  const total = MODES.reduce((n, m) => n + out[m], 0);
  if (total !== meta.counts.published) return null;
  return out;
}
