"""Apostrophes in norm(): what deleting them (instead of splitting on them) changes (2026-12-27).

ONE-OFF INVESTIGATION, NOT PART OF THE PIPELINE. Nothing in etl/ or the build calls it, and it
writes nothing in the repository. It records how the numbers in CROSSWALK_FIX_SPEC.md §4 were
measured, so they can be recomputed instead of re-derived.

The old norm() treated ' and ’ as word separators, so "Driller's" became "driller" + "s", and
the lone "s" de-pluralised to an empty word, which is part of the key on both sides. Outcome:
adopted 2026-12-27, the real norm() now deletes apostrophes before splitting and asserts that no
word is empty. This script keeps the norm() from just before that change (norm_before, which
already folds macrons) for the "before" side, and uses the real norm() for "after".

It re-implements the resolution logic of etl/build_crosswalk_index_match.py (pool, exact /
bag-of-words lookup, title -> alt-title order, index_agrees rule) and imports norm(), STOP and
build_matcher from etl/build_crosswalk_deterministic.py. The first two lines it prints are
controls, both must be 0:
  1. on every title either matcher sees, the real norm() equals "delete apostrophes, then
     norm_before": the apostrophe deletion is the only difference between the two sides;
  2. the "after" side reproduces the committed index_agrees row by row.
If norm() or the matcher changes again, a control fails and the other numbers mean nothing
until this copy is brought in line.

Needs, relative to the repository root:
  anzsco_v12_index.csv                  committed
  anzsco_v12_occupations.csv            committed (the 1,032 six-digit titles)
  anzsco_v12_unit_groups.csv            committed (read by verify_anzsco_occupations)
  out/crosswalk_tahatu_anzsco.csv       committed
  out/dim_occupation.csv                committed (MBIE ETL)
  build/data/occupations.json           committed (published mapping tiers)
  out/dim_tahatu_occupation.csv         NOT committed: written by etl/ingest_tahatu.py
                                        (needs Tahatū API credentials, or its cached
                                        out/raw_occupations.json, also not committed)

Usage: python -I scripts/experiments/apostrophe.py [repo_root] [changed_rows.csv]
  changed_rows.csv (optional) lists every row whose status, group, index_agrees or alt-title
  groups change; give a path outside the repository (a scratch directory).
"""
import csv, json, os, re, sys, unicodedata
from collections import Counter, defaultdict

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[2] if len(sys.argv) > 2 else None
_inside = lambda p: os.path.normcase(os.path.realpath(p)).startswith(os.path.normcase(os.path.realpath(ROOT)) + os.sep)
if OUT and _inside(OUT):
    sys.exit("apostrophe: write the changed-rows file outside the repository")
sys.path.insert(0, os.path.join(ROOT, "etl"))
import build_crosswalk_deterministic as bcd
from build_crosswalk_deterministic import STOP, MACRONS, norm as norm_now
from verify_anzsco_occupations import load_and_verify


# norm() as it was just before the apostrophe change (commit ae8ff1a), minus its letter assertion
# (the real norm() still runs that one): macrons folded, apostrophes split words, empty words kept.
def norm_before(title):
    s = unicodedata.normalize("NFC", title).translate(MACRONS)
    words = re.sub(r"[^a-z]+", " ", s.lower()).split()
    return tuple(w[:-1] if w.endswith("s") and not w.endswith("ss") else w for w in words)


APOS = re.compile("['\u2018\u2019]")
ANY_APOS = re.compile("['\u2018\u2019\u02bc`\u00b4]")   # for the inventory: also look for other forms

sys.stdout.reconfigure(encoding="utf-8")
rd = lambda p: list(csv.DictReader(open(p, newline="", encoding="utf-8")))
index = rd(os.path.join(ROOT, "anzsco_v12_index.csv"))
cw = {r["occupation_code"]: r for r in rd(os.path.join(ROOT, "out", "crosswalk_tahatu_anzsco.csv"))}
tah = rd(os.path.join(ROOT, "out", "dim_tahatu_occupation.csv"))
mbie = {r["anzsco_code"] for r in rd(os.path.join(ROOT, "out", "dim_occupation.csv"))}
pub_tier = {o["code"]: o["mapping_tier"] for o in json.load(open(os.path.join(ROOT, "build", "data", "occupations.json"), encoding="utf-8"))}
occ, _, _ = load_and_verify(ROOT)

bagkey = lambda n: frozenset(w for w in n if w not in STOP)
pool = [r for r in index if "(" not in r["title"] and ")" not in r["title"]]
alts_of = lambda t: [a.strip() for a in t["alt_titles_en"].split("|") if a.strip()]


def resolve(nz):
    exact, bag = defaultdict(list), defaultdict(list)
    for r in pool:
        n = nz(r["title"])
        exact[n].append(r)
        bag[bagkey(n)].append(r)

    def lookup(name):
        n = nz(name)
        if exact.get(n):
            return exact[n], "exact"
        b = bag.get(bagkey(n), [])
        if b and len({r["occupation_code"] for r in b}) == 1:
            return b, "bag"
        return [], None

    res = {}
    for t in tah:
        oc, title = t["occupation_code"], t["title_en"]
        main_hits, how = lookup(title)
        alt_ev = [(a, r) for a in alts_of(t) for r in lookup(a)[0]]
        status, ug, hits = "none", "", []
        if main_hits:
            ugs = {r["unit_group"] for r in main_hits}
            hits = [("(main)", r) for r in main_hits]
            status, ug = (f"title_{how}", ugs.pop()) if len(ugs) == 1 else ("conflict_title", "")
        elif alt_ev:
            ugs = {r["unit_group"] for _, r in alt_ev}
            hits = alt_ev
            status, ug = ("alt_unanimous", ugs.pop()) if len(ugs) == 1 else ("conflict_alt", "")
        row = cw[oc]
        consistent = ""
        if ug:
            exp = (ug, "") if ug in mbie else ("", ug)
            consistent = "yes" if (row["anzsco_code"], row["absent_code"]) == exp else "no"
        agrees = "true" if status in ("title_exact", "title_bag") and consistent == "yes" else "false"
        res[oc] = dict(status=status, ug=ug, consistent=consistent, agrees=agrees, hits=hits, title=title,
                       cur=row["anzsco_code"] or ("NONE/" + row["absent_code"]), method=row["method"],
                       alt_ugs=dict(Counter(r["unit_group"] for _, r in alt_ev)))
    return res


# control 1: the only difference between the two sides is deleting apostrophes
alltitles = ([r["title"] for r in index] + [r["Occupation"] for r in occ]
             + [t["title_en"] for t in tah] + [a for t in tah for a in alts_of(t)])
print("control: norm() vs delete-apostrophes-then-old-norm differences:",
      sum(norm_now(x) != norm_before(APOS.sub("", x)) for x in alltitles), "of", len(alltitles))
B, A = resolve(norm_before), resolve(norm_now)
print("control: after vs committed index_agrees mismatches:", sum(A[oc]["agrees"] != cw[oc]["index_agrees"] for oc in cw))

print("\n=== titles with an apostrophe (' ‘ ’; other forms ʼ ` ´ also searched) ===")
main_ap = [t for t in tah if ANY_APOS.search(t["title_en"])]
alt_ap = [(t, a) for t in tah for a in alts_of(t) if ANY_APOS.search(a)]
idx_ap = [r for r in index if ANY_APOS.search(r["title"])]
occ_ap = [r for r in occ if ANY_APOS.search(r["Occupation"])]
print(f"Tahatū main titles: {len(main_ap)}")
for t in main_ap:
    print(f"  {t['occupation_code']} {t['title_en']!r}  {norm_before(t['title_en'])} -> {norm_now(t['title_en'])}")
print(f"Tahatū alt titles: {len(alt_ap)} in {len({t['occupation_code'] for t, _ in alt_ap})} rows"
      f" (curly ’: {sum('’' in a for _, a in alt_ap)})")
for t, a in alt_ap:
    print(f"  {t['occupation_code']} {t['title_en']} | alt {a!r}  {norm_before(a)} -> {norm_now(a)}")
print(f"ABS index titles: {len(idx_ap)} ({sum(r in pool for r in idx_ap)} in the pool, the rest have parentheses)")
for r in idx_ap:
    print(f"  {r['occupation_code']} {r['unit_group']} {r['title']!r} ({r['title_type']}){'' if r in pool else ' [not in pool]'}"
          f"  {norm_before(r['title'])} -> {norm_now(r['title'])}")
print(f"ANZSCO 1,032 principal titles: {len(occ_ap)}:", [r["Occupation"] for r in occ_ap])
print("titles whose old norm() had an empty word:",
      sum("" in norm_before(x) for x in alltitles), "of", len(alltitles), "| after:", sum("" in norm_now(x) for x in alltitles))

print("\n=== does deleting apostrophes merge two titles of different groups? ===")
for name, rows, tk, gk in (("index pool", pool, "title", "unit_group"),
                           ("1,032 pool", [r for r in occ if "(" not in r["Occupation"] and ")" not in r["Occupation"]],
                            "Occupation", "Unit.Group.Code")):
    for lab, nz in (("before", norm_before), ("after", norm_now)):
        ex, bg = defaultdict(set), defaultdict(set)
        for r in rows:
            n = nz(r[tk]); ex[n].add(r[gk]); bg[bagkey(n)].add(r[gk])
        print(f"{name} {lab}: exact keys {len(ex)} (spanning >1 group {sum(len(v) > 1 for v in ex.values())}),"
              f" bag keys {len(bg)} (spanning >1 group {sum(len(v) > 1 for v in bg.values())})")

print("\n=== index matcher: rows whose status, group, index_agrees or alt-title groups change ===")
changed = [oc for oc in cw if (B[oc]["status"], B[oc]["ug"], B[oc]["agrees"], B[oc]["alt_ugs"])
           != (A[oc]["status"], A[oc]["ug"], A[oc]["agrees"], A[oc]["alt_ugs"])]
for oc in changed:
    b, a = B[oc], A[oc]
    print(f"{oc} {a['title']} | {a['method']} cur {a['cur']} | {b['status']} {b['ug']} {b['agrees']} -> {a['status']} {a['ug']}"
          f" consistent={a['consistent']} {a['agrees']} | alt groups {b['alt_ugs']} -> {a['alt_ugs']} | hits: "
          + " || ".join(f'{x} ~ {r["occupation_code"]} {r["title"]} ({r["title_type"]})' for x, r in a["hits"][:6]))
print("status before:", dict(Counter(B[oc]["status"] for oc in cw)))
print("status after: ", dict(Counter(A[oc]["status"] for oc in cw)))
print("index_agrees changes:", dict(Counter((B[oc]["agrees"], A[oc]["agrees"]) for oc in cw if B[oc]["agrees"] != A[oc]["agrees"])))
print("new conflicts:", [oc for oc in cw if A[oc]["status"].startswith("conflict") and not B[oc]["status"].startswith("conflict")])
print("new hits inconsistent with the current code:",
      [oc for oc in changed if A[oc]["ug"] and A[oc]["consistent"] != "yes"])
tier = lambda oc, a: 1 if cw[oc]["method"] in ("deterministic", "manual") else (2 if a == "true" else 3)
print("tiers before:", dict(sorted(Counter(tier(oc, B[oc]["agrees"]) for oc in pub_tier).items())),
      " after:", dict(sorted(Counter(tier(oc, A[oc]["agrees"]) for oc in pub_tier).items())))

print("\n=== deterministic matcher (1,032 principal titles, main title only) ===")
real = bcd.norm
try:
    hits = {}
    for lab, nz in (("before", norm_before), ("after", norm_now)):
        bcd.norm = nz                      # build_matcher looks norm up at call time
        m = bcd.build_matcher(occ)
        hits[lab] = {}
        for oc, r in cw.items():
            h, t = m(r["tahatu_title"])
            hits[lab][oc] = (tuple(sorted(x["Occupation.Code"] for x in h)), t)
        print(f"{lab}: hits {sum(1 for v in hits[lab].values() if v[0])}"
              f" (by tier {dict(Counter(v[1] for v in hits[lab].values() if v[0]))})")
finally:
    bcd.norm = real
for oc in cw:
    if hits["before"][oc] != hits["after"][oc]:
        print(f"  {oc} {cw[oc]['tahatu_title']}: {hits['before'][oc]} -> {hits['after'][oc]}")

if OUT:
    with open(OUT, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["occupation_code", "tahatu_title", "status_before", "group_before", "agrees_before",
                    "status_after", "group_after", "consistent_after", "agrees_after"])
        for oc in changed:
            b, a = B[oc], A[oc]
            w.writerow([oc, a["title"], b["status"], b["ug"], b["agrees"], a["status"], a["ug"], a["consistent"], a["agrees"]])
print("\nchanged rows:", len(changed), f"(written to {OUT})" if OUT else "(pass a path to list them)")
