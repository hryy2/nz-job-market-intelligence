// The only data source for the site: the static JSON that etl/build_data.py writes
// to build/data/ (served at /data/ by the vite plugin in vite.config.ts).
// Shapes below mirror build_data.py; if it changes, change these.
import { useEffect, useState } from 'react';

export type DataAsOf = {
  family: 'quarterly' | 'monthly';
  period_end: string;
  quarter?: string;
  month?: string;
};

export type Meta = {
  generated_utc: string;
  counts: {
    records: number;
    published: number;
    excluded: { code: string; title: string; reason: string }[];
    note: string;
  };
  data_as_of: Record<string, DataAsOf>;
  data_as_of_note: string;
  mapping_tiers: Record<string, { label: string; count: number }>;
  demand_modes: Record<DemandMode, number>;
  pay_disclaimer: PayDisclaimer;
  attribution_text: string;
  // Same text as attribution_text, in sections (written by write_attribution(); build_data.py
  // checks it rebuilds attribution_text exactly). Headings and bodies are shown verbatim.
  // The first (TEC) section also has fixed = the Schedule 1 paragraph and rest = our modification
  // note, split by write_attribution() (fixed + '\n' + rest === body). Never split here.
  attribution_sections: {
    sections: { heading: string; body: string; fixed?: string; rest?: string }[];
    closing: string;
  };
  comparisons: Comparisons;
  // Home page figures from occupations.json, computed in build_data.py; the analysis
  // page recomputes them (data/headline.ts checkHeadline).
  headline: {
    pay: { n: number; median: number; p05: number; p95: number; in_p05_p95: number; method: string };
    pay_training_rho: { n: number; rho: number; method: string };
  };
  contract: string[];
  demand_rules: { min_own_quarters: number; modes: Record<DemandMode, string> };
};

export type Comparisons = {
  percentile_method: string;
  pay_mid_band_midpoint: { definition: string; compared: number };
  pay_mid_band_midpoint_percentile_in_field: { definition: string; compared: number };
  training_max_years_percentile: { definition: string; compared: number };
  demand_direction: { definition: string; flat_band_pct: number; flat_band_note: string; compared: number };
};

export type DemandDirection = 'up' | 'flat' | 'down';

export type DemandMode = 'unit' | 'unit_unpublished' | 'unit_sparse' | 'major_fallback' | 'none';

export type ListingEntry = {
  code: string;
  title_en: string;
  title_mi: string | null;
  alt_titles: string[];
  // Tahatū navigation only; never joined to ANZSCO. field = Primary major of the Primary minor group
  // (null when Tahatū gives no group). Browse, filters and counts use field only.
  field: { code: string; name: string } | null;
  related_fields: { code: string; name: string }[]; // via Secondary minor groups; detail page, labelled as related
  has_description: boolean;
  has_pay: boolean;
  pay: { lower: number; mid_lower: number; mid_upper: number; upper: number } | null; // NZD a year (Tahatū)
  // Parsed in build_data.py. "No specific training" has no years: never treat it as 0.
  training: { text: string; min_years: number | null; max_years: number | null; no_specific_training: boolean };
  // Own ANZSCO group, latest quarter. null = MBIE published no figure (or no own group); never 0, never the major group.
  latest_annual_pct_change: number | null;
  mapping_tier: 1 | 2 | 3;
  demand_mode: DemandMode;
  // Which series the job-ad chart plots: unit:<code> (own group) or major:<digit> (whole major
  // group); null in mode none. Equal keys = one series (asserted in build_data.py).
  demand_series: string | null;
  // Comparisons (meta.comparisons): positions among published occupations. null = outside
  // that comparison (no pay, no training years, no own MBIE figure) -- never draw as 0.
  pay_mid_band_midpoint: number | null;
  pay_mid_band_midpoint_percentile: number | null;
  pay_mid_band_midpoint_percentile_in_field: number | null;
  field_occupations: number | null;
  field_occupations_with_pay: number | null;
  training_max_years_percentile: number | null;
  demand_direction: DemandDirection | null; // never ranked; always shown with its number
};

export type PayDisclaimer = { text: string; source: string; checked: string };

export type MajorRef = {
  code: string;
  name: string;
  anzsco_unit_groups: number;
  file: string;
};

export type Demand = {
  mode: DemandMode;
  unit: { anzsco_code: string; file: string } | null;
  major: MajorRef | null;
  banner: string | null;
};

export type Mapping = {
  tier: 1 | 2 | 3;
  tier_label: string;
  method: 'deterministic' | 'manual' | 'llm';
  index_agrees: boolean;
  // What the Tahatū MAIN title found in the ABS title index (alt titles never count).
  // same <=> index_agrees; other: one different group (rows kept by manual review,
  // asserted in build_data.py), index_group is that group; no_title_match: no match.
  index_status: 'same' | 'other' | 'no_title_match';
  index_group: { code: string; title: string } | null;
  reviewed: boolean;
  reason: string;
  anzsco_code: string | null;
  anzsco_title: string | null;
  absent_code: string | null;
  demand: Demand;
};

export type OccupationDetail = {
  code: string;
  title_en: string;
  title_mi: string | null;
  alt_titles: string[];
  what: {
    description: string | null;
    activities: string[];
    life_on_the_job: string[];
    tasks: { minor_code: string; minor_name: string; relation: string; tasks: string[] }[];
  };
  entry: {
    summary: string | null;
    in_school: string | null;
    you_need: string[];
    you_may_need: string[];
    training_duration: string | null;
    registration: { authority: string; url: string | null } | null;
  };
  pay: {
    unit: string;
    lower: number;
    mid_lower: number;
    mid_upper: number;
    upper: number;
    disclaimer: PayDisclaimer;
  } | null;
  mapping: Mapping;
  last_updated: string;
};

export type UnitDemand = {
  anzsco_code: string;
  anzsco_title: string;
  major_group: string;
  coverage_pct: number;
  quarters_present: number;
  quarters_total: number;
  last_period: string | null;
  last_quarter: string | null;
  quarters_since_last: number | null;
  present_in_latest: boolean;
  data_as_of: string;
  series: { period_start: string; quarter: string; annual_pct_change: number | null }[];
};

export type MajorPoint = {
  period_start: string;
  quarter: string;
  index_value: number | null;
  yoy_pct: number | null;
};

export type MajorDemand = {
  _note: string;
  data_as_of: string;
  groups: Record<string, { name: string; anzsco_unit_groups: number; series: MajorPoint[] }>;
  // MBIE's national TotalsIndex; yoy_pct calculated by our ETL. Reference line only.
  national_total: { _source: string; series: MajorPoint[] };
};

// MBIE's ten national industry series (analysis section 05); yoy_pct calculated by our ETL.
export type IndustryDemand = {
  _note: string;
  data_as_of: string;
  industries: { name: string; series: MajorPoint[] }[];
};

// MBIE's five national skill levels (analysis section 06), names as in the consolidated CSV
// (KEYBB); yoy_pct calculated by our ETL. Never compared with the ANZSCO major groups.
export type SkillDemand = {
  _note: string;
  data_as_of: string;
  levels: { name: string; series: MajorPoint[] }[];
};

const cache = new Map<string, Promise<unknown>>();

function getJSON<T>(path: string): Promise<T> {
  let p = cache.get(path);
  if (!p) {
    // A rejected fetch() means no HTTP response at all (the server is down or unreachable);
    // say so and name the file, instead of the browser's bare "Failed to fetch". Files fetched
    // earlier stay in this cache, so after the server stops those pages still open and only
    // new ones fail: without the path the error looked like a data problem. No retry here.
    p = fetch(`/data/${path}`).then(
      (r) => {
        if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
        return r.json();
      },
      () => {
        throw new Error(`/data/${path}: no response from the server (is it running?)`);
      }
    );
    p.catch(() => cache.delete(path));
    cache.set(path, p);
  }
  return p as Promise<T>;
}

// Shown wherever an occupation has no field: says where the gap is, like 'no description in Tahatū'.
export const NO_FIELD = 'no field in Tahatū';

export const loadMeta = () => getJSON<Meta>('meta.json');
export const loadListing = () => getJSON<ListingEntry[]>('occupations.json');
export const loadOccupation = (code: string) => {
  if (!/^[A-Z]\d{5}$/.test(code)) return Promise.reject(new Error(`Not an occupation code: ${code}`));
  return getJSON<OccupationDetail>(`occupation/${code}.json`);
};
// `file` comes from the occupation's mapping.demand (e.g. "demand/unit/3322.json").
export const loadUnitDemand = (file: string) => getJSON<UnitDemand>(file);
export const loadMajorDemand = () => getJSON<MajorDemand>('demand/major.json');
export const loadIndustryDemand = () => getJSON<IndustryDemand>('demand/industry.json');
export const loadSkillDemand = () => getJSON<SkillDemand>('demand/skill.json');

export type Async<T> = { status: 'loading' } | { status: 'error'; error: string } | { status: 'ok'; data: T };

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]): Async<T> {
  const [state, setState] = useState<Async<T>>({ status: 'loading' });
  useEffect(() => {
    let live = true;
    setState({ status: 'loading' });
    fn().then(
      (data) => live && setState({ status: 'ok', data }),
      (e: unknown) => live && setState({ status: 'error', error: String(e instanceof Error ? e.message : e) })
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}

// "2026Q2" -> "Apr–Jun 2026". The quarter column comes from the MBIE files themselves.
export function quarterLabel(q: string | null | undefined): string {
  const m = /^(\d{4})Q([1-4])$/.exec(q ?? '');
  if (!m) return q ?? '—';
  const months = ['Jan–Mar', 'Apr–Jun', 'Jul–Sep', 'Oct–Dec'][Number(m[2]) - 1];
  return `${months} ${m[1]}`;
}

export function formatSignedPct(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${Math.abs(value).toFixed(1)}%`;
}

// An MBIE index level as published (one decimal). It is change since Dec 2010 = 100, never a count.
export function formatIndex(value: number): string {
  return value.toFixed(1);
}

export function formatNZD(value: number): string {
  return new Intl.NumberFormat('en-NZ', { style: 'currency', currency: 'NZD', maximumFractionDigits: 0 }).format(value);
}

// "$83.5k": one decimal, for a figure quoted in a sentence where rounding to $84k would misstate it.
export function formatNZDk1(value: number): string {
  return `$${(Math.round(value / 100) / 10).toString()}k`;
}

export function formatNZDCompact(value: number): string {
  return `$${Math.round(value / 1000)}k`;
}

export const DIRECTION_TEXT: Record<DemandDirection, string> = { up: 'Up', flat: 'Flat', down: 'Down' };
export const DIRECTION_ARROW: Record<DemandDirection, string> = { up: '↗', flat: '→', down: '↘' };

// Said once wherever direction labels appear (CLAUDE.md: 不替来源说话 -- the band is ours).
export function flatBandNote(meta: Meta): string {
  const b = meta.comparisons.demand_direction.flat_band_pct;
  return `Up / flat / down: flat means the annual change is within ±${b}%. That band is our choice; MBIE defines none.`;
}

// Where one value sits among the others, counted from the data: how many are below,
// equal, above. The plain-words sentences on the profile cards are built from these
// counts, not read back from a percentile. `published` is the mid-rank percentile from
// build_data.py; the counts must reproduce it (same formula, CLAUDE.md 比较字段), so the
// words and the small-print number can never disagree. build_data.py asserts this for every
// occupation; if it ever fails here, null is returned and the plain-words line is left out.
// Never thrown: that would blank the detail page.
export type Placement = { below: number; same: number; above: number; n: number };
export function placeAmong(values: number[], v: number, published: number): Placement | null {
  let below = 0;
  let same = 0;
  for (const x of values) {
    if (x < v) below++;
    else if (x === v) same++;
  }
  const n = values.length;
  const pct = (100 * (below + 0.5 * same)) / n;
  if (!(Math.abs(pct - published) <= 0.05 + 1e-9)) return null;
  return { below, same, above: n - below - same, n };
}

// A share as "about 3 in 10" (rounded to the nearest tenth), for the plain-words lines.
export function inTen(count: number, n: number): string {
  const r = Math.round((count / n) * 10);
  if (count === 0) return 'none';
  if (r === 0) return 'fewer than 1 in 10';
  if (r === 10) return count === n ? 'all' : 'nearly all';
  return `about ${r} in 10`;
}

// "62.6" -> "63rd"
export function ordinal(p: number): string {
  const n = Math.round(p);
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
  return `${n}${s}`;
}
