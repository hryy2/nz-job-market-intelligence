// Figures quoted on the home page, and the checks that tie each one to the analysis
// section it links to (CLAUDE.md 每个数字都要能追到出处).
//
// The home page loads meta.json and demand/major.json only. Pay and training figures
// need all 853 occupations, so build_data.py computes them into meta.headline; the
// analysis page recomputes them from occupations.json with the code that draws 01 and
// 02 and throws if any differs (checkHeadline). Major-group change is read from
// demand/major.json by majorChanges(), the same function section 03 draws its bars from.
import type { DemandMode, MajorDemand, Meta } from './api';

export type MajorChange = { code: string; name: string; pct: number | null; quarter: string };

// Latest-quarter annual % change per major group, ranked by that change rate
// (never by index level: CLAUDE.md hard constraint 1). yoy_pct is calculated by our ETL
// from MBIE's index. Every group must end on the quarter meta.json says the index data
// runs to, or the home page would quote a different quarter from the one it labels.
export function majorChanges(major: MajorDemand, asOfQuarter: string | undefined): MajorChange[] {
  const rows = Object.entries(major.groups).map(([code, g]) => {
    const last = g.series[g.series.length - 1];
    return { code, name: g.name, pct: last.yoy_pct, quarter: last.quarter };
  });
  for (const r of rows) {
    if (r.quarter !== asOfQuarter) {
      throw new Error(`major group ${r.code} ends ${r.quarter}, but meta says index data runs to ${asOfQuarter}`);
    }
  }
  return rows.sort((a, b) => (b.pct ?? -Infinity) - (a.pct ?? -Infinity));
}

// Pay and training figures from the listing, as 01 and 02 compute them, against meta.headline.
export function checkHeadline(
  meta: Meta,
  pay: { n: number; median: number; p05: number; p95: number; inRange: number },
  training: { drawn: number; rho: number }
) {
  const h = meta.headline;
  const bad: string[] = [];
  if (pay.n !== h.pay.n) bad.push(`pay n ${pay.n} vs ${h.pay.n}`);
  if (pay.median !== h.pay.median) bad.push(`pay median ${pay.median} vs ${h.pay.median}`);
  if (pay.p05 !== h.pay.p05) bad.push(`pay 5th percentile ${pay.p05} vs ${h.pay.p05}`);
  if (pay.p95 !== h.pay.p95) bad.push(`pay 95th percentile ${pay.p95} vs ${h.pay.p95}`);
  if (pay.inRange !== h.pay.in_p05_p95) bad.push(`pay in 5th-95th ${pay.inRange} vs ${h.pay.in_p05_p95}`);
  if (training.drawn !== h.pay_training_rho.n) bad.push(`training n ${training.drawn} vs ${h.pay_training_rho.n}`);
  if (Math.abs(training.rho - h.pay_training_rho.rho) > 1e-9) bad.push(`rho ${training.rho} vs ${h.pay_training_rho.rho}`);
  if (bad.length) throw new Error(`home page figures differ from the analysis page: ${bad.join('; ')}`);
}

// Section 06's counts (meta.demand_modes) must cover every published occupation.
const MODES: DemandMode[] = ['unit', 'unit_unpublished', 'unit_sparse', 'major_fallback', 'none'];
export function demandModeCounts(meta: Meta): Record<DemandMode, number> {
  const out = Object.fromEntries(MODES.map((m) => [m, meta.demand_modes[m] ?? 0])) as Record<DemandMode, number>;
  const total = MODES.reduce((n, m) => n + out[m], 0);
  if (total !== meta.counts.published) {
    throw new Error(`demand_modes sum to ${total}, not the ${meta.counts.published} published occupations`);
  }
  return out;
}
