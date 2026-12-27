#!/usr/bin/env python3
"""
Crosswalk step 2 of 2: LLM scoring, with validation.

Two modes.

    python etl\\crosswalk_llm.py prepare out
        Writes out/llm_batches/batch_01.md ... Each file is a COMPLETE,
        self-contained prompt: the full 250-item ANZSCO menu plus a batch of
        Tahatu occupations with their descriptions and work activities.
        The full menu is included deliberately -- restricting the model to the
        lexical top-5 caps recall at about 86%, because some occupations share
        no words at all with their correct ANZSCO group.

    python etl\\crosswalk_llm.py merge out
        Reads out/llm_results/batch_01.json ... validates them hard, and
        writes out/crosswalk_tahatu_anzsco.csv.

Validation on merge is the point of this script. It rejects ANZSCO codes that
do not exist (a hallucinated code would otherwise flow silently into the app),
reports occupations that are missing or answered twice, and NEVER overwrites a
row a human has marked reviewed=true.
"""
import csv, json, os, re, sys, collections

BATCH_SIZE = 30
MAX_ACTIVITIES = 8          # keep prompts compact; 8 is plenty of signal
CONF = {'high', 'medium', 'low'}


def read(path):
    with open(path, newline='', encoding='utf-8') as f:
        return list(csv.DictReader(f))


def clip(s, n):
    s = re.sub(r'\s+', ' ', (s or '')).strip()
    return s if len(s) <= n else s[:n].rsplit(' ', 1)[0] + '...'


# --------------------------------------------------------------- prepare ----
def prepare(d):
    anz = read(os.path.join(d, 'dim_occupation.csv'))
    tah = read(os.path.join(d, 'dim_tahatu_occupation.csv'))

    acts = collections.defaultdict(list)
    ap = os.path.join(d, 'fact_occupation_activity.csv')
    if os.path.exists(ap):
        for r in sorted(read(ap), key=lambda r: (r['occupation_code'], int(r['seq']))):
            acts[r['occupation_code']].append(r['activity'])

    hints = collections.defaultdict(list)
    cp = os.path.join(d, 'crosswalk_candidates.csv')
    if os.path.exists(cp):
        for r in read(cp):
            if int(r['rank']) <= 3:
                hints[r['occupation_code']].append(f"{r['anzsco_code']} {r['anzsco_title']}")

    menu = '\n'.join(f"{r['anzsco_code']}  {r['anzsco_title']}" for r in anz)
    out_dir = os.path.join(d, 'llm_batches')
    os.makedirs(out_dir, exist_ok=True)
    for old in os.listdir(out_dir):
        if old != 'README.md':      # source/licence note, written by ingest_tahatu.write_attribution()
            os.remove(os.path.join(out_dir, old))

    batches = [tah[i:i + BATCH_SIZE] for i in range(0, len(tah), BATCH_SIZE)]
    for i, batch in enumerate(batches, 1):
        lines = []
        for t in batch:
            code = t['occupation_code']
            lines.append(f"### {code} — {t['title_en']}")
            if t.get('alt_titles_en'):
                lines.append(f"Also called: {clip(t['alt_titles_en'], 160)}")
            if t.get('description_en'):
                lines.append(f"Description: {clip(t['description_en'], 320)}")
            a = acts.get(code, [])[:MAX_ACTIVITIES]
            if a:
                lines.append('Work activities: ' + '; '.join(clip(x, 90) for x in a))
            if hints.get(code):
                lines.append('Lexical hints (may be wrong, ignore if they are): '
                             + ' | '.join(hints[code]))
            lines.append('')

        prompt = f"""# Crosswalk batch {i} of {len(batches)}

You are mapping New Zealand Tahatū career occupations onto ANZSCO 4-digit unit
groups, so that each occupation can be joined to MBIE Jobs Online demand data.

## The only question that matters

For each Tahatū occupation below, ask: **a real person doing this job — which
ANZSCO unit group would a statistician count them in?**

Judge by the work performed, not by word similarity in the titles. Two jobs can
share a word and belong in different groups ("Purchasing officer" is not a
General Clerk). Two jobs can share no words and belong in the same group
("Radiation oncologist" is a Specialist Physician).

Notes:
- Seniority matters. A manager of X usually belongs in a manager group, not in
  the group that does X.
- Prefer a specific group over an "Other ..." catch-all group. Use a catch-all
  only when no specific group fits.
- Choose exactly one code from the menu. Do not invent codes.

## The menu is INCOMPLETE — this matters

The 250 codes below are only the ANZSCO unit groups MBIE publishes demand data
for. Real ANZSCO has more groups than this; the missing ones simply have no
data, so they are not on the menu.

So when the group an occupation genuinely belongs to is NOT on the menu:

- answer `"anzsco_code": "NONE"`, and
- put the real four-digit code in `"absent_code"`.

**Do not substitute the next-best group on the menu.** Picking a near-miss
attaches another occupation's demand figures to this one, and nothing downstream
can detect that. An Agricultural inspector filed under Regulatory Inspectors
would show a user the wrong industry's hiring trend. NONE plus `absent_code` is
correct and useful: it lets the app fall back to the ANZSCO major group.

Use NONE for a genuinely unclassifiable occupation too — then omit `absent_code`.

## Confidence

- `high`   — you would defend this to a labour-market statistician
- `medium` — reasonable, but another group could be argued
- `low`    — a guess; a human must check this one

Be honest. `low` entries get reviewed by a person, which is the point. Marking a
guess as `high` is worse than saying `low`.

## Output

Write ONLY a JSON array to `out/llm_results/batch_{i:02d}.json`. No prose around
it. One object per occupation below, all {len(batch)} of them, in order:

```json
[
  {{"occupation_code": "T00048", "anzsco_code": "1419", "confidence": "high",
    "reason": "manages an accommodation business; counted with hospitality managers"}},
  {{"occupation_code": "T00396", "anzsco_code": "NONE", "absent_code": "2111",
    "confidence": "high", "reason": "actors belong in 2111, which MBIE does not publish"}}
]
```

`reason` must be one short clause. Do not restate the title.
`absent_code` only when `anzsco_code` is NONE and you know the real group.

## ANZSCO menu — the complete list, choose from these 250 only

```
{menu}
```

## Tahatū occupations in this batch ({len(batch)})

{chr(10).join(lines)}"""

        with open(os.path.join(out_dir, f'batch_{i:02d}.md'), 'w', encoding='utf-8') as f:
            f.write(prompt)

    os.makedirs(os.path.join(d, 'llm_results'), exist_ok=True)
    size = os.path.getsize(os.path.join(out_dir, 'batch_01.md'))
    print(f'wrote {len(batches)} batch files to {out_dir}')
    print(f'  {len(tah)} occupations, {BATCH_SIZE} per batch, ~{size//1024} KB each')
    print(f'  results go in {os.path.join(d, "llm_results")}/batch_NN.json')


# ----------------------------------------------------------------- merge ----
def merge(d):
    anz = {r['anzsco_code']: r['anzsco_title'] for r in read(os.path.join(d, 'dim_occupation.csv'))}
    tah = {r['occupation_code']: r['title_en'] for r in read(os.path.join(d, 'dim_tahatu_occupation.csv'))}

    res_dir = os.path.join(d, 'llm_results')
    files = sorted(f for f in os.listdir(res_dir) if f.endswith('.json')) \
        if os.path.isdir(res_dir) else []
    if not files:
        sys.exit(f'No JSON files in {res_dir}. Run the batches first.')

    seen, problems = {}, []
    for fn in files:
        p = os.path.join(res_dir, fn)
        try:
            data = json.load(open(p, encoding='utf-8'))
        except json.JSONDecodeError as e:
            problems.append(f'{fn}: not valid JSON ({e})')
            continue
        if not isinstance(data, list):
            problems.append(f'{fn}: top level is not a JSON array')
            continue
        for row in data:
            oc = str(row.get('occupation_code', '')).strip()
            ac = str(row.get('anzsco_code', '')).strip()
            cf = str(row.get('confidence', '')).strip().lower()
            rs = clip(row.get('reason', ''), 200)
            if oc not in tah:
                problems.append(f'{fn}: unknown occupation_code {oc!r}')
                continue
            if oc in seen:
                problems.append(f'{fn}: {oc} answered more than once')
                continue
            ab = str(row.get('absent_code', '')).strip()
            if ab and ab.upper() == 'NONE':
                ab = ''
            if ab and not (len(ab) == 4 and ab.isdigit()):
                problems.append(f'{fn}: {oc} -> absent_code {ab!r} is not a 4-digit code')
                ab = ''
            if ac.upper() == 'NONE':
                ac = ''
            elif ac not in anz:
                # the failure this whole function exists to catch
                problems.append(f'{fn}: {oc} -> INVALID ANZSCO code {ac!r} (not in the 250)')
                ac, cf = '', 'low'
                rs = f'[rejected invalid code] {rs}'
            if cf not in CONF:
                problems.append(f'{fn}: {oc} -> bad confidence {cf!r}, forced to low')
                cf = 'low'
            if ac and ab:
                problems.append(f'{fn}: {oc} has both anzsco_code {ac} and absent_code {ab}')
                ab = ''
            seen[oc] = {'occupation_code': oc, 'tahatu_title': tah[oc],
                        'anzsco_code': ac, 'anzsco_title': anz.get(ac, ''),
                        'absent_code': ab, 'major_group': (ac or ab)[:1],
                        'confidence': cf, 'reason': rs,
                        'method': 'llm', 'reviewed': 'false'}

    missing = [c for c in tah if c not in seen]

    # never clobber human decisions
    out_path = os.path.join(d, 'crosswalk_tahatu_anzsco.csv')
    kept = 0
    if os.path.exists(out_path):
        for r in read(out_path):
            if r.get('reviewed', '').lower() == 'true':
                seen[r['occupation_code']] = r
                kept += 1

    # index_agrees, index_status and index_group are computed by
    # build_crosswalk_index_match.py against the current code; after a merge codes
    # may have moved, so blank them everywhere rather than carry stale values.
    # build_data must refuse blanks.
    for r in seen.values():
        r['index_agrees'] = r['index_status'] = r['index_group'] = ''

    rows = [seen[c] for c in tah if c in seen]
    with open(out_path, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=['occupation_code', 'tahatu_title', 'anzsco_code',
                                          'anzsco_title', 'absent_code', 'major_group',
                                          'confidence', 'reason', 'method', 'reviewed',
                                          'index_agrees', 'index_status', 'index_group'],
                           extrasaction='ignore')
        w.writeheader()
        w.writerows(rows)

    cc = collections.Counter(r['confidence'] for r in rows)
    print(f'wrote {out_path}: {len(rows)} of {len(tah)} occupations')
    print(f'  high {cc.get("high",0)}   medium {cc.get("medium",0)}   low {cc.get("low",0)}')
    none_n = sum(1 for r in rows if not r.get('anzsco_code'))
    abs_n = sum(1 for r in rows if r.get('absent_code'))
    print(f'  mapped to NONE: {none_n}   of which the real group is known: {abs_n}')
    print(f'  (those {abs_n} can still fall back to their ANZSCO major group)')
    if kept:
        print(f'  preserved {kept} rows already marked reviewed=true')
    print('  index_agrees blanked: re-run etl/build_crosswalk_index_match.py')
    if missing:
        print(f'\n  !! {len(missing)} occupations have NO answer yet:')
        for c in missing[:15]:
            print(f'       {c}  {tah[c]}')
        if len(missing) > 15:
            print(f'       ... and {len(missing)-15} more')
    if problems:
        print(f'\n  !! {len(problems)} problems:')
        for p in problems[:20]:
            print(f'       {p}')
        if len(problems) > 20:
            print(f'       ... and {len(problems)-20} more')
    if not missing and not problems:
        print('\n  no problems. Next: review the low-confidence rows by hand,')
        print('  set reviewed=true on the ones you have checked, then re-run merge.')


if __name__ == '__main__':
    if len(sys.argv) != 3 or sys.argv[1] not in ('prepare', 'merge'):
        sys.exit(__doc__)
    (prepare if sys.argv[1] == 'prepare' else merge)(sys.argv[2])
