#!/usr/bin/env python3
"""
NZ Job Market Intelligence -- ETL for MBIE Jobs Online public data.

Usage:
    python3 -I etl_jobs_online.py <data_dir> <out_dir>

Reads three MBIE Jobs Online releases (the 4th source file, the
"vacancies by skills" xlsx, is provably redundant -- see README) and emits
tidy long-format tables plus a data dictionary.
"""
import csv, json, sys, os, datetime, collections

# ---------- dimension vocabularies (from MBIE Jobs Online) ----------
REGIONS_10 = {
    'Auckland', 'Bay of Plenty', 'Canterbury', 'Gisborne/Hawkes Bay',
    'Manawatu-Whanganui/Taranaki', 'Northland', 'Otago/Southland',
    'Tasman/Nelson/Marlborough/West Coast', 'Waikato', 'Wellington',
}
REGIONS_5 = {'Auckland', 'Wellington', 'North Island Other', 'Canterbury', 'South Island Other'}
INDUSTRIES = {
    'Business services', 'Construction', 'Education', 'Health care', 'Hospitality',
    'IT', 'Manufacturing', 'Primary', 'Sales', 'Other',
}
OCCUPATIONS = {
    'Managers', 'Professionals', 'Technicians and Trades Workers',
    'Community and Personal Service Workers', 'Clerical and Administrative Workers',
    'Sales Workers', 'Machinery Operators and Drivers', 'Labourers',
}
SKILL_LEVELS = {'Highly-Skilled', 'Skilled', 'Semi-Skilled', 'Low-Skilled', 'Unskilled'}
COMPOSITES = {'SkilledIndex', 'UnskilledIndex', 'TotalsIndex', 'TOTALS'}

SKILL_ORDER = ['Highly-Skilled', 'Skilled', 'Semi-Skilled', 'Low-Skilled', 'Unskilled']

REGION_CODE = {
    'Auckland': 'AKL', 'Bay of Plenty': 'BOP', 'Canterbury': 'CAN',
    'Gisborne/Hawkes Bay': 'GIS', 'Manawatu-Whanganui/Taranaki': 'MWT',
    'Northland': 'NTL', 'Otago/Southland': 'OTG',
    'Tasman/Nelson/Marlborough/West Coast': 'TNM', 'Waikato': 'WKO', 'Wellington': 'WGN',
}
REGION_ISLAND = {
    'Auckland': 'North', 'Bay of Plenty': 'North', 'Gisborne/Hawkes Bay': 'North',
    'Manawatu-Whanganui/Taranaki': 'North', 'Northland': 'North', 'Waikato': 'North',
    'Wellington': 'North', 'Canterbury': 'South', 'Otago/Southland': 'South',
    'Tasman/Nelson/Marlborough/West Coast': 'South',
}
ANZSCO_MAJOR = {
    '1': 'Managers', '2': 'Professionals', '3': 'Technicians and Trades Workers',
    '4': 'Community and Personal Service Workers', '5': 'Clerical and Administrative Workers',
    '6': 'Sales Workers', '7': 'Machinery Operators and Drivers', '8': 'Labourers',
}


def classify(value, region_set):
    if value in region_set:        return 'region'
    if value in INDUSTRIES:        return 'industry'
    if value in OCCUPATIONS:       return 'occupation_group'
    if value in SKILL_LEVELS:      return 'skill_level'
    if value in COMPOSITES:        return 'composite'
    return 'unknown'


def parse_dmy(s):
    """MBIE writes d/mm/yyyy; the day is always 1. In the quarterly files the month is the
    LAST month of the 3-month window (1/12/2010 = Oct-Dec 2010), checked against the monthly
    series; the output column keeps the historical name period_start."""
    d, m, y = s.strip().split('/')
    return datetime.date(int(y), int(m), int(d))


def quarter_label(d):
    return f'{d.year}Q{(d.month - 1) // 3 + 1}'


_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']


def window_label(iso):
    """'2026-09-01' -> 'Jul-Sep 2026': the 3-month window ending in that month."""
    y, m = int(iso[:4]), int(iso[5:7])
    assert m % 3 == 0, f'quarterly period not a quarter-end month: {iso}'
    return f'{_MON[m - 3]}-{_MON[m - 1]} {y}'


def read_csv(path):
    with open(path, newline='', encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))


def write_csv(path, fieldnames, rows):
    with open(path, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows)
    print(f'  wrote {os.path.basename(path):42} {len(rows):>7} rows')
    return len(rows)


# ------------------------------------------------------------------ #
BASE_PERIOD = '2010-12-01'


def build_quarterly(path):
    """Consolidated quarterly index: KEYA x KEYBB long table.

    AVI_SUM is an INDEX, independently rebased so that the quarter ending
    Dec 2010 == 100 for every single series. Verified against the monthly
    file: each quarterly value is the 3-month mean of the monthly series,
    rebased on the Oct-Dec 2010 mean.
    """
    rows = read_csv(path)
    out, unknown = [], collections.Counter()
    for r in rows:
        d = parse_dmy(r['ACTUAL_DATE'])
        keya, keybb = r['KEYA'].strip(), r['KEYBB'].strip()
        dim_type = classify(keybb, REGIONS_10)
        if dim_type == 'unknown':
            unknown[keybb] += 1
            continue
        # KEYA is the geographic scope; 'Totals' means national.
        if keya == 'Totals':
            scope, scope_code = 'National', 'NZ'
        else:
            scope, scope_code = keya, REGION_CODE.get(keya, '')
        out.append({
            'period_start': d.isoformat(),
            'quarter': quarter_label(d),
            'scope': scope,
            'scope_code': scope_code,
            'dim_type': dim_type,
            'dim_value': keybb,
            'index_value': float(r['AVI_SUM']),
        })
    if unknown:
        print('  !! unclassified KEYBB values:', dict(unknown))

    # year-on-year % change = 4 quarters back, within each series
    series = collections.defaultdict(dict)
    for r in out:
        series[(r['scope'], r['dim_type'], r['dim_value'])][r['period_start']] = r['index_value']
    for r in out:
        s = series[(r['scope'], r['dim_type'], r['dim_value'])]
        d = datetime.date.fromisoformat(r['period_start'])
        prev = datetime.date(d.year - 1, d.month, 1).isoformat()
        base = s.get(prev)
        r['yoy_pct'] = round((r['index_value'] / base - 1) * 100, 1) if base else ''
    # Common base, asserted: every series starts at the Dec 2010 quarter and equals
    # 100 there. Comparing index levels across series as change since that quarter
    # rests on this (CLAUDE.md hard constraint 1); a refresh that breaks it stops here.
    base_errors = [f'{k}: first {min(s)}, Dec 2010 {s.get(BASE_PERIOD)!r}'
                   for k, s in series.items()
                   if min(s) != BASE_PERIOD or s.get(BASE_PERIOD) != 100.0]
    if base_errors:
        sys.exit('base check failed (every series must start at 2010-12-01 = 100):\n  '
                 + '\n  '.join(base_errors[:20]))
    print(f'  base check: all {len(series)} series start at {BASE_PERIOD} = 100')
    out.sort(key=lambda r: (r['scope'], r['dim_type'], r['dim_value'], r['period_start']))
    return out


def build_monthly(path):
    """Monthly national series, wide -> long. Base: May 2007 == 100.

    Note the monthly release uses only 5 broad regions, not the 10 of the
    quarterly release. ANNUAL_CHANGE is a percentage, not an index, so it
    is split into its own table.
    """
    rows = read_csv(path)
    header = [h for h in rows[0].keys() if h != 'ACTUAL_DATE']
    index_rows, change_rows, unknown = [], [], collections.Counter()
    for r in rows:
        d = parse_dmy(r['ACTUAL_DATE'])
        for col in header:
            raw = (r[col] or '').strip()
            if raw == '':
                continue
            val = float(raw)
            if col == 'ANNUAL_CHANGE':
                change_rows.append({'period_start': d.isoformat(), 'annual_pct_change': val})
                continue
            dim_type = classify(col, REGIONS_5)
            if dim_type == 'unknown':
                unknown[col] += 1
                continue
            index_rows.append({
                'period_start': d.isoformat(),
                'dim_type': dim_type,
                'dim_value': 'All vacancies' if col == 'TOTALS' else col,
                'index_value': val,
            })
    if unknown:
        print('  !! unclassified monthly columns:', dict(unknown))
    index_rows.sort(key=lambda r: (r['dim_type'], r['dim_value'], r['period_start']))
    change_rows.sort(key=lambda r: r['period_start'])
    # A month with no month a year earlier in the file cannot have an annual change. MBIE's
    # file still writes 0.0 there (the first 12 months, from the May 2007 base): a placeholder
    # that reads like a measurement, so it is written as empty (no figure), never as 0. The
    # rule is the year-earlier month, not a date list, so a longer or shorter file still
    # gets it right. If MBIE ever puts a non-zero value in such a month, stop: the file has
    # changed in a way this rule does not cover, and a person should look.
    months = {r['period_start'] for r in change_rows}
    def year_earlier(iso):
        y, m, _ = iso.split('-')
        return f'{int(y) - 1}-{m}-01'
    for r in change_rows:
        if year_earlier(r['period_start']) not in months:
            assert r['annual_pct_change'] == 0.0, (
                f"monthly ANNUAL_CHANGE {r['annual_pct_change']} at {r['period_start']}, a month with "
                f"no month a year earlier: MBIE's file changed, check it before going on")
            r['annual_pct_change'] = ''
    return index_rows, change_rows


def build_occupational(path):
    """ANZSCO 4-digit annual % change, plus an occupation dimension table.

    Coverage varies by quarter. MBIE does not say why a group has no figure in a
    quarter, and we do not know. A missing row means only that no figure was
    published -- not zero demand, not low demand.
    """
    rows = read_csv(path)
    facts, titles = [], {}
    for r in rows:
        d = parse_dmy(r['ACTUAL_DATE'])
        code = r['ANZSCO_CODE'].strip()
        titles[code] = r['ANZSCO_TITLE'].strip()
        facts.append({
            'period_start': d.isoformat(),
            'quarter': quarter_label(d),
            'anzsco_code': code,
            'annual_pct_change': float(r['ANNUAL_PERCENTAGE_CHANGE']),
        })
    dim = [{
        'anzsco_code': c,
        'anzsco_title': t,
        'major_group_code': c[0],
        'major_group_name': ANZSCO_MAJOR.get(c[0], ''),
    } for c, t in sorted(titles.items())]

    # how many quarters each occupation actually appears in -> reliability flag
    seen = collections.Counter(f['anzsco_code'] for f in facts)
    n_q = len({f['period_start'] for f in facts})
    for row in dim:
        row['quarters_present'] = seen[row['anzsco_code']]
        row['coverage_pct'] = round(seen[row['anzsco_code']] / n_q * 100, 1)
    facts.sort(key=lambda r: (r['anzsco_code'], r['period_start']))
    return facts, dim, n_q


def build_dims():
    regions = [{
        'region': r, 'region_code': REGION_CODE[r], 'island': REGION_ISLAND[r],
    } for r in sorted(REGIONS_10)]
    skills = [{'skill_level': s, 'rank': i + 1} for i, s in enumerate(SKILL_ORDER)]
    return regions, skills


# ------------------------------------------------------------------ #
def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    data_dir, out_dir = sys.argv[1], sys.argv[2]
    os.makedirs(out_dir, exist_ok=True)
    p = lambda name: os.path.join(data_dir, name)
    o = lambda name: os.path.join(out_dir, name)
    counts = {}

    print('[1/4] consolidated quarterly index')
    q = build_quarterly(p('consolidated_quarterly.csv'))
    counts['fact_vacancy_index_quarterly'] = write_csv(
        o('fact_vacancy_index_quarterly.csv'),
        ['period_start', 'quarter', 'scope', 'scope_code', 'dim_type', 'dim_value',
         'index_value', 'yoy_pct'], q)

    print('[2/4] monthly national series')
    mi, mc = build_monthly(p('monthly_series.csv'))
    counts['fact_vacancy_index_monthly'] = write_csv(
        o('fact_vacancy_index_monthly.csv'),
        ['period_start', 'dim_type', 'dim_value', 'index_value'], mi)
    counts['fact_national_annual_change_monthly'] = write_csv(
        o('fact_national_annual_change_monthly.csv'),
        ['period_start', 'annual_pct_change'], mc)

    print('[3/4] detailed occupational data')
    of, od, n_q = build_occupational(p('detailed_occupational.csv'))
    counts['fact_occupation_annual_change'] = write_csv(
        o('fact_occupation_annual_change.csv'),
        ['period_start', 'quarter', 'anzsco_code', 'annual_pct_change'], of)
    counts['dim_occupation'] = write_csv(
        o('dim_occupation.csv'),
        ['anzsco_code', 'anzsco_title', 'major_group_code', 'major_group_name',
         'quarters_present', 'coverage_pct'], od)

    print('[4/4] dimension tables')
    regions, skills = build_dims()
    counts['dim_region'] = write_csv(o('dim_region.csv'),
                                     ['region', 'region_code', 'island'], regions)
    counts['dim_skill_level'] = write_csv(o('dim_skill_level.csv'),
                                          ['skill_level', 'rank'], skills)

    # ---------- data dictionary / caveats ----------
    qd = sorted({r['period_start'] for r in q})
    md = sorted({r['period_start'] for r in mi})
    mcd = sorted({r['period_start'] for r in mc})
    ofd = sorted({r['period_start'] for r in of})
    meta = {
        'generated_utc': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),
        'source': 'MBIE Jobs Online (public release), New Zealand',
        'row_counts': counts,
        'tables': {
            'fact_vacancy_index_quarterly': {
                'grain': 'period_start x scope x dim_type x dim_value',
                'measure': 'index_value',
                'base_period': '2010-12-01 quarter = 100, rebased INDEPENDENTLY per series',
                'period_range': [qd[0], qd[-1]],
                'scope': 'National + 10 regions',
                'note': f'period_start (historical name) is the LAST month of the 3-month window; '
                        f'{qd[-1]} means the {window_label(qd[-1])} quarter.',
            },
            'fact_vacancy_index_monthly': {
                'grain': 'period_start x dim_type x dim_value',
                'measure': 'index_value',
                'base_period': '2007-05-01 = 100',
                'period_range': [md[0], md[-1]],
                'scope': 'National only; regions collapsed to 5 broad areas',
                'note': 'Strongly seasonal -- June peaks, December troughs. '
                        'Compare year-on-year, never month-on-month.',
            },
            'fact_national_annual_change_monthly': {
                'grain': 'period_start',
                'measure': 'annual_pct_change (percent, already a change)',
                'period_range': [mcd[0], mcd[-1]],
                'scope': 'National only',
                'note': "The ANNUAL_CHANGE column of MBIE's monthly file, as published, except months "
                        'with no month a year earlier in the file (the first 12, from the May 2007 '
                        "base): MBIE's file has 0.0 there, written here as empty (no figure). Our "
                        'reading: placeholders, not measured changes. Never draw them as 0.',
            },
            'fact_occupation_annual_change': {
                'grain': 'period_start x anzsco_code',
                'measure': 'annual_pct_change (percent, already a change)',
                'period_range': [ofd[0], ofd[-1]],
                'scope': 'National only',
                'note': f'period_start is the LAST month of the quarter, as in '
                        f'fact_vacancy_index_quarterly. Coverage varies by quarter across {n_q} quarters. '
                        'MBIE published no figure for an absent occupation that quarter; MBIE does not state why, and we do not know. Do not read absence as zero or low demand. dim_occupation.coverage_pct shows how often each group is published.',
            },
        },
        'critical_caveats': [
            'Every measure is an INDEX or a PERCENTAGE CHANGE. There are no absolute '
            'vacancy counts anywhere in the public Jobs Online release.',
            'Every series is set to 100 at the Dec 2010 quarter (checked on each run: '
            'every series starts there at exactly 100). Levels of different series can '
            'be compared only as change since that common base quarter: "Auckland IT = 52" '
            'means Auckland IT ads are 48% below their own Dec 2010 level. A level is never '
            'a size: "Auckland IT = 52" and "Northland IT = 52" do not mean equal vacancy '
            'numbers, and 150 vs 120 does not mean more ads. Never compute shares or volumes.',
            'Wherever several index series are shown together, the label must say what is '
            'compared ("change since Dec 2010"). Annual % change compares between series '
            'as a growth rate.',
            'Jobs Online counts online job ADVERTISEMENTS. MBIE: "Jobs Online monitors changes in an index of online job advertisements, not the number of actual online job advertisements." and "Online job advertisements are a proxy for all job advertisements as there are other forms of advertising." (mbie.govt.nz Jobs Online page, About Jobs Online, checked 2026-12-16)',
            'SkilledIndex / UnskilledIndex are separate series in the source file. Our check (National, 63 quarters, June 2026 download): SkilledIndex never equals the sum of Highly-Skilled + Skilled + Semi-Skilled and lies within their range every quarter; likewise UnskilledIndex vs Low-Skilled + Unskilled. Never add skill_level series together.',
        ],
        'redundant_source': {
            'file': 'jobs-online-vacancies-by-skills-unadjusted-quarterly-september-2026.xlsx',
            'finding': 'All 3,200 data cells (64 quarters x 10 regions x 5 skill levels; '
                       'no National column) match the consolidated CSV exactly, both ways; '
                       'the other 5 sheets are chartsheets with no data. Excluded from the '
                       'pipeline. First checked on the June 2026 edition (3,150 cells).',
            'mbie': 'MBIE Jobs Online page: "All unadjusted data in the above Excel files is '
                    'available in this consolidated file" (checked 2026-12-25)',
        },
    }
    # every fact table gets the same entry: grain, measure, period_range (first and last
    # period_start actually written), scope, note; index tables also say their base_period.
    # (Two annual-change tables once went without period_range for a whole refresh.)
    ranges = {'fact_vacancy_index_quarterly': qd, 'fact_vacancy_index_monthly': md,
              'fact_national_annual_change_monthly': mcd, 'fact_occupation_annual_change': ofd}
    facts = [t for t in counts if t.startswith('fact_')]
    assert sorted(facts) == sorted(meta['tables']) == sorted(ranges), (facts, list(meta['tables']))
    for t in facts:
        keys = ['grain', 'measure'] + (['base_period'] if 'index' in t else []) + ['period_range', 'scope', 'note']
        assert list(meta['tables'][t]) == keys, (t, list(meta['tables'][t]))
        assert meta['tables'][t]['period_range'] == [ranges[t][0], ranges[t][-1]], t
    with open(o('metadata.json'), 'w', encoding='utf-8') as f:
        json.dump(meta, f, indent=2, ensure_ascii=False)
    print(f'  wrote {"metadata.json":42}')
    print('\nDone. Quarterly range', qd[0], '->', qd[-1], '| Monthly range', md[0], '->', md[-1])


if __name__ == '__main__':
    main()
