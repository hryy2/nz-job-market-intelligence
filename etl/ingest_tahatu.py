#!/usr/bin/env python3
"""
Tahatu Career Navigator -- Occupations API ingestion.

RUN THIS LOCALLY. Your API credentials never belong in this file, in git,
or in a chat window. They are read from the environment:

    export TAHATU_API_KEY='...'
    export TAHATU_CLIENT_ID='...'
    python3 ingest_tahatu.py ./tahatu_out

Writes a raw JSON cache plus flat CSVs. Re-running is cheap: the raw cache is
reused unless --refresh is passed, and --since does an incremental pull.

Per the TEC API Agreement the app must not re-expose this API or its content
except under the licence, so this ingests into your OWN store. Keep the
attribution (out/attribution_public.txt, from write_attribution) wherever the data is displayed.
"""
import argparse, csv, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request

BASE = 'https://api.tahatu.govt.nz'
PAGE_LIMIT = 100          # docs default is 20; raise politely
THROTTLE_S = 0.6          # rate limits are not published -- stay gentle
MAX_RETRIES = 5

ATTRIBUTION = (
    'This data is sourced from the Tertiary Education Commission through the '
    'Tahatū Career Navigator website (www.tahatu.govt.nz) and used under the '
    'CC BY 4.0 licence. All or some of the information has been modified by '
    '{modifier}. TEC has not approved, endorsed or tested these modifications. '
    'TEC will not be held accountable for any errors within this data.'
)

# Tahatū career ideas are built on O*NET (titles, descriptions, tasks, and the
# detailedWorkActivities phrases), so O*NET needs its own attribution.
# Elements follow the O*NET disclaimer on https://tahatu.govt.nz/our-data
ONET_ATTRIBUTION = (
    'This project includes information from O*NET OnLine by the U.S. Department '
    'of Labor, Employment and Training Administration (USDOL/ETA), used under the '
    'CC BY 4.0 license. O*NET® is a trademark of USDOL/ETA. This information was '
    'first modified by the Tertiary Education Commission for Tahatū, and has been '
    'further modified (restructured, and shortened or partly left out only in '
    'the excerpts used for ANZSCO mapping) by {modifier}. USDOL/ETA has '
    'not approved, endorsed, or tested these modifications.'
)

# anzsco_v12_occupations.csv / anzsco_v12_unit_groups.csv (repo root).
# Provenance and the checks that justify trusting them: CROSSWALK_FIX_SPEC.md §1.
# Public part: source, copyright, acknowledgement, licence. Licence checked
# 2026-12-21 against both owners' copyright pages (see the note in ATTRIBUTION_FILE).
# The last sentence is Stats NZ's prescribed statement for content that is
# adapted or included in a collection, with "based on/includes" resolved to
# "includes"; it must stay word for word (curly apostrophe included).
ANZSCO_ATTRIBUTION = (
    'This project uses the Australian and New Zealand Standard Classification of '
    'Occupations (ANZSCO), Version 1.2, published jointly by the Australian Bureau '
    'of Statistics (ABS) and Stats NZ. © Commonwealth of Australia 2013 / '
    '© Crown Copyright New Zealand 2013. ABS and Stats NZ are acknowledged as the '
    'source. The classification content has not been modified. The ABS material '
    'is used under the Creative Commons Attribution 4.0 International licence. '
    'This work includes Stats NZ’s data which are licensed by Stats NZ for reuse '
    'under the Creative Commons Attribution 4.0 International licence.'
)
# Internal record: where the files came from and what was done to them.
ANZSCO_PROVENANCE = (
    'Structure (anzsco_v12_occupations.csv, anzsco_v12_unit_groups.csv): not '
    'downloaded from the ABS website directly; taken from the open-source '
    'nzherald/ANZSCO data package, which bundles the original ABS release file '
    '"1220.0 ANZSCO Version 1.2 Structure v3.xls" and a CSV derived from it '
    '(provenance and verification: CROSSWALK_FIX_SPEC.md section 1). '
    'Title index (anzsco_v12_index.csv): extracted from the ABS release file '
    '"12200 ANZSCO Version 1.2 Index of Principal Titles, Alternative Titles and '
    'Specialisations v3.xls", downloaded from the ABS 1220.0 Version 1.2 page; the '
    'original file is not redistributed in this repository. '
    'anzsco_v12_unit_groups.csv '
    'is an extraction to one row per unit group, with lower-cased column names and '
    'an added in_mbie_menu flag, and anzsco_v12_index.csv separates the index '
    'markers (P/A/S/N, Aus/NZ) into their own columns.'
)

# Tahatū pay data comes from Stats NZ Census, the IDI and Inland Revenue data.
# API Agreement Schedule 1 points to the Terms and Conditions and Our Data
# pages for the attribution each source needs. Wording below is the Disclaimers
# section of https://tahatu.govt.nz/our-data (checked 2026-12-16), adapted as
# listed in STATSNZ_ADAPTATIONS -- nothing else is changed.
STATSNZ_ATTRIBUTION = (
    'This project includes information sourced from Stats NZ in accordance with '
    'the Data and Statistics Act 2022 and used under the CC BY 4.0 license. This '
    'information was first modified by the Tertiary Education Commission for '
    'Tahatū, and has been further modified (restructured) by {modifier}. Stats NZ '
    'will not be held accountable for any error or inaccurate findings within the '
    'content.\n\n'
    'Census data: This project includes Census data, via Tahatū. Access to that '
    'data was provided by Stats NZ under conditions designed to give effect to the '
    'security and confidentiality provisions of the Data and Statistics Act 2022. '
    'The pay information is the work of the TEC, not Stats NZ or individual data '
    'suppliers.\n\n'
    'Integrated Data Infrastructure: This project includes Stats NZ data from the '
    'Integrated Data Infrastructure (IDI), via Tahatū. That data is not official '
    'statistics. The data has been created for research purposes from IDI which is '
    'carefully managed by Stats NZ.\n\n'
    'Inland Revenue tax data: Some of the pay information in this project is based '
    'in part on tax data supplied by Inland Revenue to Stats NZ under the Tax '
    'Administration Act 1994 for statistical purposes. Any discussion of data '
    'limitations or weaknesses is in the context of using the IDI for statistical '
    'purposes and is not related to the data\'s ability to support Inland '
    'Revenue\'s core operational requirements.'
)
STATSNZ_ADAPTATIONS = """\
Adapted from the Disclaimers on https://tahatu.govt.nz/our-data (checked
2026-12-16), which the Tahatū API Agreement (Schedule 1) points to. Changes:
- "Tahatū content includes" / "This website includes" -> "This project includes"
  (Census and IDI paragraphs also add "via Tahatū").
- "All or some of the information has been modified by Tahatū" -> two layers
  (TEC for Tahatū, then this project), as in the O*NET paragraph.
- "TEC takes full responsibility for this content" omitted: it is TEC's
  statement about its own site; this project cannot make it for TEC about our
  modifications.
- "The content of this website is the work of the TEC" -> "The pay information
  is the work of the TEC", for the same reason.
- "Some of the content on this website" -> "Some of the pay information in this
  project"."""

PROJECT_NAME = 'NZ Job Market Intelligence'   # the one name: attribution, site title, READMEs

# Two sentences on purpose: the site shows TEC's own text; an LLM was used only
# for the ANZSCO mapping. One sentence read as "the page text is LLM-generated".
# Facts behind it: build_data.py publishes the English fields as stored (strip,
# split into lists). crosswalk_llm.py prepare: title in full; description capped
# at 320 characters, a cap no description reaches (so in full); alternative
# titles cut at 160; first MAX_ACTIVITIES (8) work activities, each cut at 90,
# the rest left out. Shortening and leaving out are stated separately: in a
# licence notice, under-stating what was passed on is the wrong direction.
# What the LLM was given, per occupation. One string, used in the attribution
# and in out/llm_batches/README.md, so the two cannot say different things.
LLM_INPUT = (
    'the occupation\'s title and description in full, its alternative titles cut '
    'to at most 160 characters, and the first eight of its work activities, each '
    'cut to at most 90 characters; any further work activities were left out'
)
TEC_MODIFICATIONS = (
    'Modifications made in this project: Tahatū content has been restructured '
    'into tables and lists, and only some of its fields are used. The occupation '
    'text and pay figures shown here are Tahatū\'s own, not rewritten. '
    'Separately, to suggest an ANZSCO code for each occupation, a large language '
    'model (LLM) was given ' + LLM_INPUT + '. The LLM was used only for this '
    'mapping to ANZSCO codes and wrote none of the occupation text shown.'
)

# out/llm_batches/README.md: the content goes where the prompts go, so the
# notice goes with it. Built from the same strings as the attribution.
LLM_BATCHES_README = """\
# LLM prompts for the Tahatū → ANZSCO crosswalk

Generated by `etl/ingest_tahatu.py` (`write_attribution()`), from the same
strings as the attribution. Do not edit by hand: change that script.

## What these are

The exact prompts sent to a large language model (LLM) to build
`out/crosswalk_tahatu_anzsco.csv`: {n} files, `batch_NN.md`, each answered by
`out/llm_results/batch_NN.json`.

## Why they are committed

They are the record of what was actually sent to the model, one for one with
the answers in `out/llm_results/`. `python -I etl/crosswalk_llm.py prepare out`
does write identical files from unchanged inputs (`dim_occupation.csv`,
`dim_tahatu_occupation.csv`, `fact_occupation_activity.csv`,
`crosswalk_candidates.csv`), but once the Tahatū data is refreshed a re-run
writes different files, and this batch could no longer be rebuilt. A re-run
also replaces the batch files in this folder.

## What is in them

Tahatū content, for each occupation: {llm_input}.

Also: the ANZSCO unit group titles that MBIE publishes data for (the menu the
model chooses from), and lexical hints written by this project.

## Source and licence

{tec}
{licence}

{onet}

{anzsco}

The full attribution, with notes on how the wording was checked:
`out/ATTRIBUTION.txt`.
"""
# MBIE prescribes no attribution wording (https://www.mbie.govt.nz/copyright,
# checked 2026-12-21: "attribute it to the Ministry of Business, Innovation and
# Employment and abide by other licence terms"), so this is the generic CC BY
# form: source, copyright notice, licence, change made. yoy_pct is computed by
# etl_jobs_online.py, hence "calculated".
MBIE_SOURCE = (
    'Job vacancy index data: Jobs Online, Ministry of Business, Innovation and '
    'Employment (MBIE). Crown Copyright ©. Used under the Creative Commons '
    'Attribution 4.0 International licence. The data has been restructured by '
    '{modifier}, and annual percentage changes for the index series have been '
    'calculated from it.'
)

# Every source used under CC BY needs: source, copyright notice, the licence
# named, and a link to it (CLAUDE.md hard constraint 3). The link is the same
# for all five, so it is one string appended to each section. The TEC fixed
# wording is not touched: the line lands in the section's 'rest' part.
# Copyright notices are only those the source itself states: TEC's and O*NET's
# prescribed wordings carry none, and none is invented for them.
LICENCE_LINE = 'Licence: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/'
# Stats NZ: "Crown copyright ©. All material Stats NZ produces is protected by
# Crown copyright." (https://www.stats.govt.nz/about-us/copyright, 2026-12-21)
STATSNZ_COPYRIGHT = 'Stats NZ data: Crown copyright ©.'
NOT_AFFILIATED = ('This project is not affiliated with, approved by, or endorsed by TEC, '
                  'USDOL/ETA, ABS, Stats NZ or MBIE.')

# Two files, built from the same section strings so they cannot drift apart:
#   attribution_public.txt  what the site shows (build_data.py reads only this)
#   ATTRIBUTION.txt         the internal record: the public sections plus the
#                           notes on how the wording was checked and adapted
# The whole of both is generated here so a re-run can never silently shrink
# either back to the TEC paragraph alone. To change wording, change this file.
SECTIONS = [  # (heading, key)
    ('Tertiary Education Commission (Tahatū)', 'tec'),
    ('O*NET', 'onet'),
    ('ANZSCO (ABS / Stats NZ)', 'anzsco'),
    ('Stats NZ / IDI / Inland Revenue (Tahatū pay data)', 'statsnz'),
    ('Ministry of Business, Innovation and Employment', 'mbie'),
]

INTERNAL_HEADER = """\
ATTRIBUTION — {project} (internal record)
The site shows attribution_public.txt, not this file. This file adds the notes
below each heading; everything else is identical to the public file.
Wording checked against https://tahatu.govt.nz/our-data and
https://tahatu.govt.nz/using-our-content on 2026-12-15.
The TEC paragraph is the fixed wording from the Tahatū API Agreement (Schedule 1)
and must not be altered. (The website's general-reuse version differs slightly:
"This content ... errors within this content".)
"""

INTERNAL_NOTES = {
    'anzsco': ('Licence: checked 2026-12-21, resolved (previously an open item).\n'
               'The index file carries two ownership lines on every sheet, "© Commonwealth of\n'
               'Australia 2013" and "© Crown Copyright New Zealand 2013", and no licence notice.\n'
               'ABS half: https://www.abs.gov.au/website-privacy-copyright-and-disclaimer says all\n'
               'material on the website is CC BY 4.0, with listed exceptions; the only one naming\n'
               'a classification is "Occupation Standard Classification for Australia (OSCA)\n'
               'branding and artwork". The sentence "Where no indication of licensing is provided\n'
               'within the product, full copyright terms will apply." sits in the paragraph on\n'
               'customised data reports for individual clients; we read it as not covering\n'
               'public downloads. The archived 1220.0 v1.2 page links to that page as\n'
               '"Creative commons".\n'
               'NZ half: https://www.stats.govt.nz/about-us/copyright says content Stats NZ\n'
               'produces is CC BY 4.0 unless otherwise specified, except photos, graphics, logos\n'
               'or anything with a specific copyright statement. We read "© Crown Copyright New\n'
               'Zealand 2013" as an ownership notice, not such a statement, because the same\n'
               'page says all Stats NZ material is protected by Crown copyright and then\n'
               'licenses it. Our reading, not a statement by ABS or Stats NZ.\n'
               'Public text now: ABS material used under CC BY 4.0, plus the Stats NZ statement\n'
               'for adapted / collected content ("includes"): the CSVs restructure the files and\n'
               'the project combines them with other sources.\n'
               "Source and copyright lines are from this project's records (CROSSWALK_FIX_SPEC.md\n"
               'section 1) and the index file itself.\n'
               'Provenance: ' + ANZSCO_PROVENANCE),
    'statsnz': STATSNZ_ADAPTATIONS,
    'mbie': ('Licence: checked 2026-12-21 against https://www.mbie.govt.nz/copyright. MBIE\n'
             'prescribes no attribution wording, so the notice is the generic CC BY form.\n'
             'The Jobs Online page has no licence statement of its own (footer: "Crown\n'
             'copyright © 2026"); we read it as covered by the site-wide CC BY 4.0 licence.'),
}

# Strings that belong to the internal record only; their presence in the
# public file means a note leaked.
INTERNAL_MARKERS = ('TODO', 'Wording checked', 'Changes:', 'must not be altered',
                    'CROSSWALK_FIX_SPEC', '.csv', '.xls', 'internal record')


def write_attribution(out_dir, modifier=PROJECT_NAME):
    if modifier != PROJECT_NAME:
        print(f'WARNING: attribution written with modifier {modifier!r}, '
              f'not the project name {PROJECT_NAME!r}', file=sys.stderr)
    body = {
        'tec': ATTRIBUTION.format(modifier=modifier) + '\n' + TEC_MODIFICATIONS + '\n' + LICENCE_LINE,
        'onet': ONET_ATTRIBUTION.format(modifier=modifier) + '\n' + LICENCE_LINE,
        'anzsco': ANZSCO_ATTRIBUTION + '\n' + LICENCE_LINE,
        'statsnz': (STATSNZ_ATTRIBUTION.format(modifier=modifier) + '\n\n'
                    + STATSNZ_COPYRIGHT + ' ' + LICENCE_LINE),
        'mbie': MBIE_SOURCE.format(modifier=modifier) + '\n' + LICENCE_LINE,
    }
    public = '\n\n'.join(f'== {h} ==\n{body[k]}' for h, k in SECTIONS) + '\n\n' + NOT_AFFILIATED + '\n'
    internal = (INTERNAL_HEADER.format(project=PROJECT_NAME) + '\n'
                + '\n\n'.join(f'== {h} ==\n' + (INTERNAL_NOTES[k] + '\n\n' if k in INTERNAL_NOTES else '')
                              + body[k] for h, k in SECTIONS)
                + '\n\n' + NOT_AFFILIATED + '\n')

    leaked = [m for m in INTERNAL_MARKERS if m in public]
    assert not leaked, f'internal notes in attribution_public.txt: {leaked}'
    for k in body:
        assert body[k] in public and body[k] in internal, k
        assert LICENCE_LINE in body[k], f'{k}: no licence link'
    assert NOT_AFFILIATED in public and NOT_AFFILIATED in internal

    batches_dir = os.path.join(out_dir, 'llm_batches')
    n_batches = len([f for f in os.listdir(batches_dir) if re.fullmatch(r'batch_\d+\.md', f)]) \
        if os.path.isdir(batches_dir) else 0
    tec_fixed = ATTRIBUTION.format(modifier=modifier)
    readme = LLM_BATCHES_README.format(n=n_batches, llm_input=LLM_INPUT, tec=tec_fixed, licence=LICENCE_LINE,
                                       onet=body['onet'], anzsco=body['anzsco'])
    assert LLM_INPUT in body['tec'] and LLM_INPUT in readme
    assert all(x in public and x in readme for x in (tec_fixed, body['onet'], body['anzsco']))
    if n_batches:
        with open(os.path.join(batches_dir, 'README.md'), 'w', encoding='utf-8', newline='\n') as f:
            f.write(readme)
    else:
        print(f'WARNING: no batch files in {batches_dir}; README.md not written', file=sys.stderr)

    # Same public text, structured, so the site can show headings without parsing
    # the '== ... ==' markers. Must rebuild attribution_public.txt exactly.
    # The TEC section also carries its Schedule 1 fixed paragraph ('fixed') apart
    # from our modification note ('rest'): the site shows 'fixed' unfolded, since
    # it holds TEC's disclaimer, not only credit. Split here, never on the site.
    public_doc = {'sections': [{'heading': h, 'body': body[k]} for h, k in SECTIONS],
                  'closing': NOT_AFFILIATED}
    public_doc['sections'][0].update(fixed=tec_fixed, rest=TEC_MODIFICATIONS + '\n' + LICENCE_LINE)
    assert public_text_of(public_doc) == public
    check_fixed_split(public_doc)

    for name, text in (('attribution_public.txt', public), ('ATTRIBUTION.txt', internal)):
        with open(os.path.join(out_dir, name), 'w', encoding='utf-8', newline='\n') as f:
            f.write(text)
    with open(os.path.join(out_dir, 'attribution_public.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(public_doc, f, ensure_ascii=False, indent=1)
        f.write('\n')


def check_fixed_split(doc):
    """The TEC section's 'fixed' + newline + 'rest' must be its body, word for word."""
    sec = doc['sections'][0]
    assert sec['heading'].startswith('Tertiary Education Commission'), sec['heading']
    assert sec['fixed'] + '\n' + sec['rest'] == sec['body'], 'TEC fixed/rest do not rebuild the section'
    assert 'TEC will not be held accountable' in sec['fixed']
    assert all('fixed' not in s for s in doc['sections'][1:])


def public_text_of(doc):
    """attribution_public.json -> the exact text of attribution_public.txt."""
    return ('\n\n'.join(f"== {s['heading']} ==\n{s['body']}" for s in doc['sections'])
            + '\n\n' + doc['closing'] + '\n')


def load_dotenv(path='.env'):
    """Read KEY=VALUE lines from a .env file into os.environ (stdlib only).

    Existing environment variables win, so you can override the file from the shell.
    Values are never printed.
    """
    if not os.path.exists(path):
        return
    with open(path, encoding='utf-8') as f:
        for raw in f:
            line = raw.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            key, _, val = line.partition('=')
            key, val = key.strip(), val.strip().strip('"').strip("'")
            if key and val and key not in os.environ:
                os.environ[key] = val
    print(f'  loaded credentials from {path}')


def creds():
    load_dotenv()
    k, c = os.environ.get('TAHATU_API_KEY'), os.environ.get('TAHATU_CLIENT_ID')
    if not k or not c:
        sys.exit('ERROR: TAHATU_API_KEY / TAHATU_CLIENT_ID not found.\n'
                 '       Put them in a .env file next to this project, or set them in your shell.\n'
                 '       Do not hardcode them and do not paste them into any chat.')
    return k, c


def get(path, params, key, client_id):
    """GET with retry. Never prints header values."""
    url = f'{BASE}{path}'
    if params:
        url += '?' + urllib.parse.urlencode({k: v for k, v in params.items() if v is not None})
    for attempt in range(1, MAX_RETRIES + 1):
        req = urllib.request.Request(url, headers={
            'X-API-KEY': key,
            'X-Client-ID': client_id,
            'Accept': 'application/json',
        })
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            if e.code in (401, 403):
                sys.exit(f'ERROR: HTTP {e.code} -- credentials rejected. '
                         'Check the two env vars; the key is not printed here by design.')
            if e.code == 429 or e.code >= 500:
                wait = min(2 ** attempt, 30)
                print(f'  HTTP {e.code}; backing off {wait}s (attempt {attempt}/{MAX_RETRIES})')
                time.sleep(wait)
                continue
            sys.exit(f'ERROR: HTTP {e.code} on {path} -- {e.reason}')
        except urllib.error.URLError as e:
            wait = min(2 ** attempt, 30)
            print(f'  network error ({e.reason}); retrying in {wait}s')
            time.sleep(wait)
    sys.exit(f'ERROR: gave up on {path} after {MAX_RETRIES} attempts.')


def fetch_all(key, client_id, since=None, until=None):
    """Cursor-paginate /occupations. Returns the full list of records."""
    out, cursor, page = [], None, 0
    while True:
        page += 1
        payload = get('/occupations', {
            'Limit': PAGE_LIMIT,
            'Cursor': cursor,
            'Filter.LastUpdatedAfter': since,
            'Filter.LastUpdatedBefore': until,
        }, key, client_id)
        batch = payload.get('data') or []
        out.extend(batch)
        total = payload.get('totalCount')
        print(f'  page {page:>3}: +{len(batch):>3} records  (total so far {len(out)}'
              + (f' of {total}' if total else '') + ')')
        cursor = payload.get('nextCursor')
        if not cursor or not batch:
            break
        time.sleep(THROTTLE_S)
    return out


# ---------------- flattening ----------------
def txt(v):
    """Fields may arrive as a string or a list of strings; normalise to text."""
    if v is None:
        return ''
    if isinstance(v, list):
        return ' | '.join(str(x).strip() for x in v if x is not None)
    return str(v).strip()


def pay(rec):
    """Live API returns 'remuneration' (correct spelling).

    The published OpenAPI spec and docs say 'renumeration' -- the SPEC IS WRONG.
    Verified against a real response 2026-12-08. Both are accepted in case TEC
    ever "fixes" the API to match its own spec.
    """
    return rec.get('remuneration') or rec.get('renumeration') or {}


def as_list(v):
    """Fields may arrive as a list or a single string; always return a list."""
    if v is None:
        return []
    if isinstance(v, list):
        return [str(x).strip() for x in v if x is not None and str(x).strip()]
    t = str(v).strip()
    return [t] if t else []


def flatten(records):
    occ, groups, tasks, activities = [], [], [], []
    for r in records:
        code = r.get('occupationCode', '')
        er = r.get('entryRequirements') or {}
        p = pay(r)
        ra = r.get('registrationAuthority') or {}
        for i, act in enumerate(as_list(r.get('detailedWorkActivitiesEnglish')), 1):
            activities.append({'occupation_code': code, 'seq': i, 'activity': act})
        occ.append({
            'occupation_code': code,
            'title_en': txt(r.get('titleEnglish')),
            'title_mi': txt(r.get('titleMaori')),
            'title_plural_en': txt(r.get('titlePluralEnglish')),
            'alt_titles_en': txt(r.get('altJobTitlesEnglish')),
            'description_en': txt(r.get('descriptionEnglish')),
            'kaupapa_en': txt(r.get('kaupapaDescriptionEnglish')),
            'detailed_work_activities_en': txt(r.get('detailedWorkActivitiesEnglish')),
            'life_on_the_job_en': txt(r.get('lifeOnTheJobEnglish')),
            'training_duration': txt(r.get('trainingDuration')),
            'entry_summary_en': txt(er.get('entrySummaryEnglish')),
            'entry_in_school_en': txt(er.get('entryInSchoolEnglish')),
            'entry_you_need_en': txt(er.get('entryYouNeedEnglish')),
            'entry_you_may_need_en': txt(er.get('entryYouMayNeedEnglish')),
            'has_pay': int(bool(p)),
            'pay_lower': p.get('payLowerBound', ''),
            'pay_mid_lower': p.get('payMidLowerBound', ''),
            'pay_mid_upper': p.get('payMidUpperBound', ''),
            'pay_upper': p.get('payUpperBound', ''),
            'registration_authority': txt(ra.get('nameEnglish')),
            'registration_url': txt(ra.get('websiteUrl')),
            'last_updated': txt(r.get('lastUpdatedDate')),
        })
        for mg in (r.get('minorGroups') or []):
            minor = mg.get('minorGroup') or {}
            majors = minor.get('majorGroups') or mg.get('majorGroups') or []
            if not majors:
                majors = [{}]
            for mj in majors:
                major = mj.get('majorGroup') or {}
                groups.append({
                    'occupation_code': code,
                    'minor_relation': mg.get('minorGroupRelationType', ''),
                    'minor_code': minor.get('code', ''),
                    'minor_name_en': txt(minor.get('nameEnglish')),
                    'major_relation': mj.get('majorGroupRelationType', ''),
                    'major_code': major.get('code', ''),
                    'major_name_en': txt(major.get('nameEnglish')),
                })
            for t in (minor.get('tasks') or []):
                tasks.append({
                    'occupation_code': code,
                    'minor_code': minor.get('code', ''),
                    'task': txt(t if not isinstance(t, dict)
                                else t.get('taskEnglish') or t.get('nameEnglish') or t),
                })
    return occ, groups, tasks, activities


def write_csv(path, rows, name):
    if not rows:
        print(f'  (no rows for {name}, skipped)')
        return
    keys = list(rows[0].keys())
    with open(path, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=keys, extrasaction='ignore')
        w.writeheader()
        w.writerows(rows)
    print(f'  wrote {name:34} {len(rows):>6} rows')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out_dir')
    ap.add_argument('--since', help='ISO UTC, e.g. 2026-01-01T00:00:00Z (incremental pull)')
    ap.add_argument('--until', help='ISO UTC')
    ap.add_argument('--refresh', action='store_true', help='ignore the raw JSON cache')
    ap.add_argument('--modifier', default=PROJECT_NAME, help='name for the attribution string (default: the project name)')
    a = ap.parse_args()

    os.makedirs(a.out_dir, exist_ok=True)
    raw_path = os.path.join(a.out_dir, 'raw_occupations.json')

    if os.path.exists(raw_path) and not a.refresh and not a.since:
        print(f'Using cached {raw_path} (pass --refresh to re-fetch)')
        records = json.load(open(raw_path, encoding='utf-8'))
    else:
        key, client_id = creds()
        print('Fetching from Tahatu Occupations API...')
        records = fetch_all(key, client_id, a.since, a.until)
        with open(raw_path, 'w', encoding='utf-8') as f:
            json.dump(records, f, ensure_ascii=False, indent=1)
        print(f'  cached raw JSON -> {raw_path}')

    print(f'\n{len(records)} occupation records. Flattening...')
    occ, groups, tasks, activities = flatten(records)
    write_csv(os.path.join(a.out_dir, 'dim_tahatu_occupation.csv'), occ, 'dim_tahatu_occupation.csv')
    write_csv(os.path.join(a.out_dir, 'bridge_occupation_group.csv'), groups, 'bridge_occupation_group.csv')
    write_csv(os.path.join(a.out_dir, 'fact_occupation_task.csv'), tasks, 'fact_occupation_task.csv')
    write_csv(os.path.join(a.out_dir, 'fact_occupation_activity.csv'), activities,
              'fact_occupation_activity.csv')

    write_attribution(a.out_dir, a.modifier)

    # ---- what we most need to know: is there any ANZSCO hook? ----
    print('\n--- schema reconnaissance (paste this back, it contains no credentials) ---')
    if records:
        all_keys = sorted({k for r in records for k in r.keys()})
        print('top-level keys:', all_keys)
        HOOKS = ('anzsco', 'nol', 'onet', 'soc', 'isco', 'classification', 'occupationgroup')
        anz = [k for k in all_keys if any(h in k.lower() for h in HOOKS)]
        print('classification-code-looking keys:', anz or 'NONE FOUND')
        # also look one level down, inside nested objects
        nested = set()
        for r in records[:50]:
            for k, v in r.items():
                if isinstance(v, dict):
                    nested |= {f'{k}.{kk}' for kk in v
                               if any(h in kk.lower() for h in HOOKS)}
        print('nested classification-code-looking keys:', sorted(nested) or 'NONE FOUND')
        majors = sorted({(g['major_code'], g['major_name_en']) for g in groups if g['major_code']})
        print(f'major groups ({len(majors)}):')
        for c, n in majors:
            print(f'   {c:>5}  {n}')
        pays = [o for o in occ if o['pay_lower'] not in ('', None)]
        print(f'pay data present on {len(pays)}/{len(occ)} occupations')
        dwa = [o for o in occ if o['detailed_work_activities_en']]
        print(f'detailed work activities present on {len(dwa)}/{len(occ)} occupations')
        print(f'activity rows: {len(activities)}  '
              f'(avg {len(activities)/max(len(dwa),1):.1f} per occupation with activities)')
        print(f'pay object key seen: '
              f'{sorted({k for r in records for k in r if "numerat" in k or "munerat" in k})}')
        print('sample record (one, English fields only):')
        s = occ[0]
        for k in ('occupation_code', 'title_en', 'training_duration', 'pay_lower', 'pay_upper'):
            print(f'   {k} = {s.get(k)!r}')
        print(f'   detailed_work_activities_en[:200] = {s.get("detailed_work_activities_en", "")[:200]!r}')
    print('--- end reconnaissance ---')


if __name__ == '__main__':
    main()
