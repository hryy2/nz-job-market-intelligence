import {
  ACTIVITIES,
  CROSSWALKS,
  DATASET_META,
  INDEX_POINTS,
  MAJOR_GROUP_LABELS,
  OCCUPATIONS,
  OCCUPATION_CHANGES,
  OCCUPATION_FIELD_MAP,
  isSampleOccupation,
} from '../data/mockData';
import type {
  Activity,
  Crosswalk,
  DemandResolution,
  Occupation,
  OccupationChange,
} from '../types/careers';

export function getOccupationByCode(code: string): Occupation | undefined {
  return OCCUPATIONS.find((o) => o.occupation_code === code);
}

export function getActivitiesForOccupation(code: string): Activity[] {
  return ACTIVITIES.filter((a) => a.occupation_code === code).sort((a, b) => a.seq - b.seq);
}

export function getCrosswalkForOccupation(code: string): Crosswalk | undefined {
  return CROSSWALKS.find((c) => c.occupation_code === code);
}

export function getFieldMapping(code: string) {
  return OCCUPATION_FIELD_MAP.find((m) => m.occupation_code === code);
}

export function resolveOccupationDemand(occupationCode: string): DemandResolution {
  const crosswalk = getCrosswalkForOccupation(occupationCode);
  const field = getFieldMapping(occupationCode);

  if (!crosswalk) {
    return {
      state: 'no_data',
      reason: 'No ANZSCO mapping record is available for this occupation.',
    };
  }

  // Case 1 or 2: anzsco_code is present
  if (crosswalk.anzsco_code.trim() !== '') {
    const ownSeries = OCCUPATION_CHANGES.filter(
      (row) => row.anzsco_code === crosswalk.anzsco_code
    ).sort((a, b) => a.period_start.localeCompare(b.period_start));

    const latestOwn = ownSeries[ownSeries.length - 1];
    const hasCurrentOwn = latestOwn && latestOwn.quarter === DATASET_META.latest_quarter;

    if (hasCurrentOwn) {
      return {
        state: 'own',
        anzsco_code: crosswalk.anzsco_code,
        anzsco_title: crosswalk.anzsco_title,
        series: ownSeries,
        latest: latestOwn,
      };
    }

    // Suppressed this quarter (either stopped earlier like 1419 after Jun 2023, or completely suppressed) -> fall back to industry series
    const industryName = field?.industry ?? '';
    const industrySeries = INDEX_POINTS.filter(
      (pt) => pt.dim_type === 'industry' && pt.dim_value === industryName && pt.scope === 'National'
    ).sort((a, b) => a.period_start.localeCompare(b.period_start));

    if (industrySeries.length > 0) {
      return {
        state: 'industry_fallback',
        suppressed_anzsco_code: crosswalk.anzsco_code,
        suppressed_anzsco_title: crosswalk.anzsco_title,
        industry: industryName,
        priorOwnSeries: ownSeries.length > 0 ? ownSeries : undefined,
        series: industrySeries,
        latest: industrySeries[industrySeries.length - 1],
      };
    }
  }

  // Case 3a: anzsco_code is empty, absent_code is set -> show ANZSCO major group trend
  if (crosswalk.anzsco_code.trim() === '' && crosswalk.absent_code.trim() !== '') {
    const majorSeries = INDEX_POINTS.filter(
      (pt) =>
        pt.dim_type === 'occupation_group' &&
        pt.dim_value === crosswalk.major_group &&
        pt.scope === 'National'
    ).sort((a, b) => a.period_start.localeCompare(b.period_start));

    if (majorSeries.length > 0) {
      return {
        state: 'major_group',
        absent_code: crosswalk.absent_code,
        major_group: crosswalk.major_group,
        major_group_label:
          MAJOR_GROUP_LABELS[crosswalk.major_group] ?? `ANZSCO Major Group ${crosswalk.major_group}`,
        series: majorSeries,
        latest: majorSeries[majorSeries.length - 1],
      };
    }
  }

  // Case 3b: No data at all
  return {
    state: 'no_data',
    reason:
      crosswalk.reason ||
      'Official employment demand statistics do not cover this occupation.',
  };
}

export function formatNZD(value: number | ''): string {
  if (value === '' || typeof value !== 'number') return 'to load';
  return new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency: 'NZD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNZDCompact(value: number | ''): string {
  if (value === '' || typeof value !== 'number') return 'to load';
  return `$${Math.round(value / 1000)}k`;
}

export function formatSignedPct(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const sign = value > 0 ? '+' : value < 0 ? '−' : '';
  return `${sign}${Math.abs(value).toFixed(1)}%`;
}

export function formatQuarterShort(quarter: string): string {
  const match = /^(\d{4})Q([1-4])$/.exec(quarter);
  if (!match) return quarter;
  const [, year, q] = match;
  const months: Record<string, string> = {
    '1': 'Mar',
    '2': 'Jun',
    '3': 'Sep',
    '4': 'Dec',
  };
  return `${months[q]} ${year}`;
}

export function getLatestOwnOccupationRankings(): Array<{
  occupation: Occupation;
  change: OccupationChange;
  crosswalk: Crosswalk;
  fieldLabel: string;
  isSample: boolean;
}> {
  const results: Array<{
    occupation: Occupation;
    change: OccupationChange;
    crosswalk: Crosswalk;
    fieldLabel: string;
    isSample: boolean;
  }> = [];

  for (const occ of OCCUPATIONS) {
    const res = resolveOccupationDemand(occ.occupation_code);
    const cw = getCrosswalkForOccupation(occ.occupation_code);
    const field = getFieldMapping(occ.occupation_code);
    if (res.state === 'own' && cw) {
      results.push({
        occupation: occ,
        change: res.latest,
        crosswalk: cw,
        fieldLabel: field?.field_label ?? 'General',
        isSample: isSampleOccupation(occ.occupation_code),
      });
    }
  }

  return results.sort((a, b) => b.change.annual_pct_change - a.change.annual_pct_change);
}

// Deterministic activity matcher (never returns a percentage score)
const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'that',
  'this',
  'have',
  'has',
  'into',
  'over',
  'your',
  'they',
  'them',
  'their',
  'will',
  'work',
  'worked',
  'working',
  'year',
  'years',
  'using',
  'also',
  'across',
  'through',
  'about',
  'other',
  'some',
  'more',
  'most',
  'team',
]);

const STEM_EQUIVALENTS: Record<string, string[]> = {
  book: ['booking', 'bookings', 'reserve', 'reservation', 'reservations', 'schedule', 'scheduling'],
  booking: ['bookings', 'reservation', 'reservations'],
  supervise: [
    'supervised',
    'supervising',
    'manage',
    'managed',
    'managing',
    'lead',
    'led',
    'roster',
    'rostered',
    'rostering',
  ],
  roster: ['rostered', 'rostering', 'shift', 'shifts', 'schedule', 'scheduling'],
  manage: ['managed', 'managing', 'supervise', 'supervised', 'coordinate', 'coordinated', 'oversee'],
  event: ['events', 'function', 'functions', 'conference', 'conferences', 'wananga'],
  bar: ['bars', 'beverage', 'beverages', 'drinks', 'alcohol', 'liquor'],
  restaurant: ['restaurants', 'dining', 'cafe', 'cafes', 'hospitality', 'catering', 'kitchen'],
  alcohol: ['liquor', 'licensing', 'licence', 'license', 'gaming'],
  complaint: ['complaints', 'handle', 'handled', 'handling', 'customer', 'guest'],
  train: ['trained', 'training', 'new', 'starter', 'starters', 'staff', 'apprentice', 'apprentices'],
  code: ['coding', 'program', 'programming', 'software', 'script', 'scripting', 'develop', 'developed', 'developer'],
  test: ['testing', 'tested', 'qa', 'debug', 'debugging', 'diagnose'],
  data: [
    'dataset',
    'datasets',
    'sql',
    'analytics',
    'analysis',
    'analyse',
    'analyze',
    'reporting',
    'report',
    'reports',
    'chart',
    'charts',
  ],
  build: ['building', 'construct', 'constructed', 'construction', 'timber', 'framing', 'carpentry', 'site'],
  draw: ['drawing', 'drawings', 'cad', 'bim', 'plan', 'plans', 'blueprint', 'design', 'designs'],
  cost: ['costs', 'budget', 'budgets', 'spreadsheet', 'spreadsheets', 'estimate', 'estimates', 'financial'],
  teach: ['teaching', 'taught', 'lesson', 'lessons', 'student', 'students', 'tamariki', 'classroom', 'curriculum'],
  maori: ['māori', 'reo', 'tikanga', 'marae', 'whanau', 'whānau', 'kaumatua', 'kaumātua', 'powhiri', 'pōwhiri'],
  security: ['cyber', 'cybersecurity', 'firewall', 'firewalls', 'breach', 'vulnerability', 'vulnerabilities', 'incident'],
  cook: ['cooking', 'cooked', 'chef', 'menu', 'menus', 'ingredients', 'food', 'hygiene', 'kitchen'],
};

function normalizeToken(word: string): string {
  const cleaned = word
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
  if (cleaned.length <= 2) return '';
  if (cleaned.endsWith('ing') && cleaned.length > 5) return cleaned.slice(0, -3);
  if (cleaned.endsWith('ies') && cleaned.length > 4) return cleaned.slice(0, -3) + 'y';
  if (cleaned.endsWith('ed') && cleaned.length > 4) return cleaned.slice(0, -2);
  if (cleaned.endsWith('s') && cleaned.length > 3) return cleaned.slice(0, -1);
  return cleaned;
}

function expandToken(rawToken: string): Set<string> {
  const result = new Set<string>();
  const cleanRaw = rawToken
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
  if (!cleanRaw || STOP_WORDS.has(cleanRaw)) return result;

  const norm = normalizeToken(cleanRaw);
  if (cleanRaw.length > 2) result.add(cleanRaw);
  if (norm && !STOP_WORDS.has(norm)) result.add(norm);

  for (const [root, synonyms] of Object.entries(STEM_EQUIVALENTS)) {
    const allGroup = [root, ...synonyms].map((w) =>
      w
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
    );
    if (allGroup.includes(cleanRaw) || allGroup.includes(norm)) {
      for (const item of allGroup) {
        result.add(item);
        const itemNorm = normalizeToken(item);
        if (itemNorm) result.add(itemNorm);
      }
    }
  }
  return result;
}

export type SkillMatchResult = {
  occupation: Occupation;
  fieldLabel: string;
  isSample: boolean;
  matchedCount: number;
  totalActivities: number;
  matchedActivities: Array<{
    activity: Activity;
    matchedTerms: string[];
  }>;
  unmatchedActivities: Activity[];
};

export function matchSkillsToOccupations(inputText: string): SkillMatchResult[] {
  const trimmed = inputText.trim();
  if (!trimmed) return [];

  const rawWords = trimmed.split(/[\s,.;:/()\n\r-]+/).filter(Boolean);
  const userTokens = new Set<string>();
  for (const w of rawWords) {
    for (const expanded of expandToken(w)) {
      userTokens.add(expanded);
    }
  }

  if (userTokens.size === 0) return [];

  const results: SkillMatchResult[] = [];

  for (const occupation of OCCUPATIONS) {
    const activities = getActivitiesForOccupation(occupation.occupation_code);
    const matchedActivities: Array<{ activity: Activity; matchedTerms: string[] }> = [];
    const unmatchedActivities: Activity[] = [];

    for (const act of activities) {
      const actWords = act.activity.split(/[\s,.;:/()-]+/).filter(Boolean);
      const matchedTermsSet = new Set<string>();

      for (const aw of actWords) {
        const cleanAw = aw
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]/g, '');
        if (!cleanAw || STOP_WORDS.has(cleanAw) || cleanAw.length <= 2) continue;

        const normAw = normalizeToken(cleanAw);
        if (userTokens.has(cleanAw) || (normAw && userTokens.has(normAw))) {
          matchedTermsSet.add(aw.toLowerCase().replace(/[^a-z0-9āēīōū]/gi, ''));
        }
      }

      if (matchedTermsSet.size > 0) {
        matchedActivities.push({
          activity: act,
          matchedTerms: Array.from(matchedTermsSet),
        });
      } else {
        unmatchedActivities.push(act);
      }
    }

    if (matchedActivities.length > 0) {
      const field = getFieldMapping(occupation.occupation_code);
      results.push({
        occupation,
        fieldLabel: field?.field_label ?? 'General',
        isSample: isSampleOccupation(occupation.occupation_code),
        matchedCount: matchedActivities.length,
        totalActivities: activities.length,
        matchedActivities,
        unmatchedActivities,
      });
    }
  }

  return results.sort((a, b) => {
    if (b.matchedCount !== a.matchedCount) return b.matchedCount - a.matchedCount;
    if (a.isSample !== b.isSample) return a.isSample ? 1 : -1;
    return a.occupation.title_en.localeCompare(b.occupation.title_en);
  });
}
