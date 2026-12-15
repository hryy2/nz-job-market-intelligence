#!/usr/bin/env python3
"""
Crosswalk step 1 of 2: lexical blocking.

For each Tahatu occupation (854), propose the top-N most plausible ANZSCO
4-digit unit groups (250). This is the CHEAP pass -- pure string matching,
no LLM, no network, standard library only. Its job is to cut 854 x 250 =
213,500 possible pairs down to a few thousand worth a careful look.

    python etl\\build_crosswalk_candidates.py out

Reads   out/dim_occupation.csv            (ANZSCO side: code + title)
        out/dim_tahatu_occupation.csv     (Tahatu side: titles + description)
        out/fact_occupation_activity.csv  (Tahatu side: work activities)
Writes  out/crosswalk_candidates.csv

The output is NOT the crosswalk. It is a shortlist. Step 2 scores these with
an LLM; a human then reviews the low-confidence ones. Nothing here should ever
be presented to a user as an authoritative mapping.
"""
import csv, math, os, re, sys, collections

TOP_N = 5

# Tokens that carry no discriminating power in occupation titles.
STOP = {
    'and', 'or', 'of', 'the', 'a', 'an', 'in', 'for', 'to', 'with', 'other',
    'nec', 'not', 'elsewhere', 'classified', 'nfd', 'general', 'misc',
    'miscellaneous', 'worker', 'workers', 'professional', 'professionals',
    'specialist', 'specialists', 'officer', 'officers', 'staff', 'person',
    'persons', 'assistant', 'assistants',
}

# Deliberately small: only irregulars that actually appear in these two
# vocabularies. A general stemmer would over-merge (e.g. "planner"/"plan").
IRREGULAR = {
    'people': 'person', 'men': 'man', 'women': 'woman', 'children': 'child',
    'technicians': 'technician', 'analyses': 'analysis',
}


def singular(w):
    if w in IRREGULAR:
        return IRREGULAR[w]
    if len(w) > 4 and w.endswith('ies'):
        return w[:-3] + 'y'
    if len(w) > 4 and w.endswith('ses'):
        return w[:-2]
    if len(w) > 3 and w.endswith('s') and not w.endswith(('ss', 'us', 'is')):
        return w[:-1]
    return w


def tokens(text, keep_stop=False):
    words = re.findall(r"[a-z]+", (text or '').lower())
    out = [singular(w) for w in words if len(w) > 1]
    return [w for w in out if keep_stop or w not in STOP]


def read(path):
    with open(path, newline='', encoding='utf-8') as f:
        return list(csv.DictReader(f))


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    d = sys.argv[1]
    anz = read(os.path.join(d, 'dim_occupation.csv'))
    tah = read(os.path.join(d, 'dim_tahatu_occupation.csv'))

    acts = collections.defaultdict(list)
    act_path = os.path.join(d, 'fact_occupation_activity.csv')
    if os.path.exists(act_path):
        for r in read(act_path):
            acts[r['occupation_code']].append(r['activity'])
    print(f'ANZSCO unit groups: {len(anz)}   Tahatu occupations: {len(tah)}   '
          f'activity rows: {sum(len(v) for v in acts.values())}')

    # ---- IDF over both title vocabularies: rare words discriminate ----
    docs = [tokens(r['anzsco_title']) for r in anz] + [tokens(r['title_en']) for r in tah]
    df = collections.Counter()
    for toks in docs:
        df.update(set(toks))
    N = len(docs)
    idf = {w: math.log(N / (1 + c)) + 1.0 for w, c in df.items()}
    w_of = lambda t: idf.get(t, math.log(N) + 1.0)

    anz_tok = [(r, set(tokens(r['anzsco_title']))) for r in anz]

    def score(cand_tokens, anzset):
        """Weighted overlap, normalised by the ANZSCO side.

        Normalising by the ANZSCO title (not the union) stops long Tahatu
        descriptions from being penalised for their extra words.
        """
        if not anzset or not cand_tokens:
            return 0.0
        shared = cand_tokens & anzset
        if not shared:
            return 0.0
        return sum(w_of(t) for t in shared) / sum(w_of(t) for t in anzset)

    rows, diag = [], []
    for t in tah:
        code = t['occupation_code']
        title_t = set(tokens(t['title_en']))
        alt_t = set(tokens(t.get('alt_titles_en', '')))
        # activities and description are weaker, broader signals
        wide_t = set(tokens(' '.join(acts.get(code, []))[:4000])) | \
                 set(tokens((t.get('description_en', '') or '')[:600]))

        scored = []
        for r, anzset in anz_tok:
            s_title = score(title_t, anzset)
            s_alt = score(alt_t, anzset)
            s_wide = score(wide_t, anzset)
            # title dominates; alt titles are nearly as trustworthy;
            # activities only break ties
            total = max(s_title, 0.9 * s_alt) + 0.15 * s_wide
            if total <= 0:
                continue
            # How SPECIFIC is the evidence? A match carried only by a generic
            # head noun ("manager", "operator") is near worthless: "Accommodation
            # manager" scores 1.00 against "General Managers" on the word
            # "manager" alone. Record the rarest shared token's weight so step 2
            # can distrust these instead of being fooled by a high score.
            shared = (title_t | alt_t) & anzset
            spec = max((w_of(t) for t in shared), default=0.0) / (math.log(N) + 1.0)
            scored.append((total, s_title, s_alt, s_wide, spec, r))
        scored.sort(key=lambda x: -x[0])
        top = scored[:TOP_N]

        best = top[0][0] if top else 0.0
        second = top[1][0] if len(top) > 1 else 0.0
        gap = round(best - second, 4)
        top_spec = top[0][4] if top else 0.0
        # Triage: who needs the LLM / a human, and why.
        if not top:
            verdict = 'no_candidate'
        elif top_spec < 0.55:
            verdict = 'generic_match'      # carried by a head noun only
        elif gap < 0.15:
            verdict = 'ambiguous'          # top1 and top2 too close
        elif best >= 0.60:
            verdict = 'likely'             # still must be reviewed, never auto-accepted
        else:
            verdict = 'uncertain'
        for rank, (tot, st, sa, sw, spec, r) in enumerate(top, 1):
            rows.append({
                'occupation_code': code,
                'tahatu_title': t['title_en'],
                'rank': rank,
                'anzsco_code': r['anzsco_code'],
                'anzsco_title': r['anzsco_title'],
                'lex_score': round(tot, 4),
                'title_score': round(st, 4),
                'alt_score': round(sa, 4),
                'context_score': round(sw, 4),
                'specificity': round(spec, 3),
                'top1_gap': gap if rank == 1 else '',
                'triage': verdict if rank == 1 else '',
            })
        diag.append((best, gap, top_spec, verdict, t['title_en'],
                     top[0][5]['anzsco_title'] if top else '(no candidate)'))

    out = os.path.join(d, 'crosswalk_candidates.csv')
    with open(out, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    print(f'wrote {out}: {len(rows)} candidate pairs for {len(tah)} occupations')

    # ---------------- quality report ----------------
    print('\n--- triage report (paste this back; it is only titles and scores) ---')
    counts = collections.Counter(x[3] for x in diag)
    print('  triage verdicts (top-1 candidate per occupation):')
    for v in ('likely', 'uncertain', 'ambiguous', 'generic_match', 'no_candidate'):
        c = counts.get(v, 0)
        print(f'    {v:<14} {c:>4}  ({c/len(diag)*100:.0f}%)')
    print('  NOTE: even "likely" is a shortlist entry, never an accepted mapping.')

    def sample(pred, n, label):
        sel = [x for x in diag if pred(x)]
        if not sel:
            return
        print(f'\n  {label}  ({len(sel)} total, showing {min(n, len(sel))}):')
        step = max(1, len(sel) // n)
        for b, g, sp, v, tt, at in sel[::step][:n]:
            print(f'    score{b:5.2f} gap{g:5.2f} spec{sp:5.2f}  {tt[:34]:36} -> {at[:46]}')

    diag.sort(key=lambda x: -x[0])
    sample(lambda x: x[3] == 'likely', 6, 'likely  (sanity-check these look right)')
    sample(lambda x: x[3] == 'generic_match', 6,
           'generic_match  (HIGH SCORE BUT UNTRUSTWORTHY - head-noun collisions)')
    sample(lambda x: x[3] == 'ambiguous', 5, 'ambiguous  (top1 and top2 too close)')
    sample(lambda x: x[3] == 'uncertain', 5, 'uncertain')
    sample(lambda x: x[3] == 'no_candidate', 6, 'no_candidate  (straight to the LLM)')
    print('--- end triage report ---')


if __name__ == '__main__':
    main()
