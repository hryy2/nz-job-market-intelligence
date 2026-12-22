import type { ListingEntry } from '../data/api';
import { fiveNumbers, payValue, type FiveNum, type RangeGroup } from './PayByField';

// Home page 02: Tahatū pay by training time. Same drawing as 01 (PayRangeRows), rows are
// the upper end of Tahatū's training time ("0-2 years" counts as 2). Occupations whose
// training is "No specific training" have no years at all: they are left out and counted,
// never put at 0. Every fact the section states is computed here from the data.

export const TRAINING_BANDS = [
  { key: '1', name: 'Up to 1 year', lo: 1, hi: 1 },
  { key: '2', name: 'Up to 2 years', lo: 2, hi: 2 },
  { key: '3', name: 'Up to 3 years', lo: 3, hi: 3 },
  { key: '4', name: 'Up to 4 years', lo: 4, hi: 4 },
  { key: '5', name: 'Up to 5 years', lo: 5, hi: 5 },
  { key: '6-15', name: 'Over 5 years', lo: 6, hi: 15 }, // upper ends of 6 to 15 years
] as const;

export type TrainingBand = RangeGroup & { five: FiveNum; short: string };

// Spearman rank correlation, tied values share their average rank.
function ranks(x: number[]): number[] {
  const idx = x.map((_, i) => i).sort((a, b) => x[a] - x[b]);
  const r = new Array<number>(x.length);
  for (let i = 0; i < idx.length; ) {
    let j = i;
    while (j + 1 < idx.length && x[idx[j + 1]] === x[idx[i]]) j++;
    for (let k = i; k <= j; k++) r[idx[k]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return r;
}
function pearson(a: number[], b: number[]): number {
  const ma = a.reduce((s, v) => s + v, 0) / a.length;
  const mb = b.reduce((s, v) => s + v, 0) / b.length;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < a.length; i++) {
    num += (a[i] - ma) * (b[i] - mb);
    da += (a[i] - ma) ** 2;
    db += (b[i] - mb) ** 2;
  }
  return num / Math.sqrt(da * db);
}

export function payByTraining(listing: ListingEntry[]) {
  const withPay = listing.filter((o) => o.pay_mid_band_midpoint !== null);
  const drawn = withPay.filter((o) => o.training.max_years !== null);
  const noYears = withPay.filter((o) => o.training.max_years === null);
  // "no years" must mean Tahatū's "No specific training", nothing else slips through
  // (asserted in build_data.py; if it ever fails here, 02 draws no rows and its rho is NaN, so
  // checkHeadline shows 'These figures could not be verified': never thrown)
  const valid = noYears.every((o) => o.training.no_specific_training);

  // A band whose five numbers fail their checks is not drawn (fiveNumbers returns null).
  // build_data.py asserts every band is non-empty and passes, and that the bands cover every
  // drawn occupation once, so on published data all six are here.
  const bands: TrainingBand[] = !valid ? [] : TRAINING_BANDS.flatMap((b) => {
    const occs = drawn.filter((o) => (o.training.max_years as number) >= b.lo && (o.training.max_years as number) <= b.hi);
    const five = fiveNumbers(occs.map(payValue));
    return five ? [{ key: b.key, name: b.name, short: b.key === '1' ? '1-year' : b.key === '6-15' ? 'over-5-year' : `${b.key}-year`, occs, five }] : [];
  });
  // The sentences compare neighbouring bands and name the first and last: only state them
  // when every band is drawn, so they never compare across a missing row.
  const complete = bands.length === TRAINING_BANDS.length;

  // median steps that go down instead of up
  const dips = complete ? bands.slice(1).flatMap((b, i) => (b.five[2] < bands[i].five[2] ? [{ from: bands[i], to: b }] : [])) : [];
  // overlap: rows whose 25th percentile is below the 75th percentile of the shortest row
  const first = bands[0];
  const overlapped = complete ? bands.slice(1).filter((b) => b.five[1] < first.five[3]) : [];

  // the widest row: its most shared value, and who shares it
  const topFacts = (() => {
    if (!complete) return null;
    const top = bands[bands.length - 1];
    const counts = new Map<number, ListingEntry[]>();
    for (const o of top.occs) counts.set(payValue(o), [...(counts.get(payValue(o)) ?? []), o]);
    const [sharedValue, sharers] = [...counts.entries()].sort((a, b) => b[1].length - a[1].length)[0];
    return {
      band: top,
      health: top.occs.filter((o) => o.field?.name === 'Health').length,
      sharedValue,
      sharers: [...sharers].sort((a, b) => a.title_en.localeCompare(b.title_en)),
      sharersHealth: sharers.filter((o) => o.field?.name === 'Health').length,
      sharedQuantiles: (['25th percentile', 'median', '75th percentile'] as const).filter((_, k) => top.five[k + 1] === sharedValue),
    };
  })();

  const rho = !valid ? NaN : pearson(
    ranks(drawn.map((o) => o.training.max_years as number)),
    ranks(drawn.map(payValue))
  );

  return {
    bands,
    drawn: drawn.length,
    noYears: noYears.length,
    dips,
    first,
    overlapped,
    rho,
    top: topFacts,
  };
}
