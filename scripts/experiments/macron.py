"""Macron folding before norm() in the index matcher: what it would change (2026-12-27).

ONE-OFF INVESTIGATION, NOT PART OF THE PIPELINE. Nothing in etl/ or the build calls it, and it
writes nothing in the repository. It records how the numbers in CROSSWALK_FIX_SPEC.md §4 were
measured, so they can be recomputed instead of re-derived.

It re-implements the resolution logic of etl/build_crosswalk_index_match.py (pool, exact /
bag-of-words lookup, title -> alt-title order, index_agrees rule) with a variant pool or
normalisation, and imports norm() and STOP from etl/build_crosswalk_deterministic.py. The first
line it prints is a control: the current rule must reproduce the committed index_agrees row by
row ("mismatches: 0"). If the matcher has changed since 2026-12-27 the control fails and the
other numbers mean nothing until this copy is brought in line.

Needs, relative to the repository root:
  anzsco_v12_index.csv                  committed
  out/crosswalk_tahatu_anzsco.csv       committed
  out/dim_occupation.csv                committed (MBIE ETL)
  build/data/occupations.json           committed (published mapping tiers)
  out/dim_tahatu_occupation.csv         NOT committed: written by etl/ingest_tahatu.py
                                        (needs Tahatū API credentials, or its cached
                                        out/raw_occupations.json, also not committed)

Pool unchanged (parenthesised titles still excluded). Variant: fold ā ē ī ō ū (and capitals)
to the base letter on both sides before norm(). Outcome: adopted 2026-12-27, the real norm()
now folds; this script keeps the old norm() for the "before" side (see norm_before). Also prints the positive control used in §4
(a macron spelling of two index titles misses unfolded and hits folded).

Usage: python -I scripts/experiments/macron.py [repo_root]
"""
import csv, json, os, re, sys
from collections import Counter, defaultdict

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "etl"))
from build_crosswalk_deterministic import STOP, norm as norm_now

# Since 2026-12-27 the real norm() folds macrons itself (the outcome of this test). To keep the
# "unfolded" side of the experiment, this is norm() as it was before that change, unchanged.
def norm_before(title):
    words = re.sub(r"[^a-z]+", " ", title.lower()).split()
    return tuple(w[:-1] if w.endswith("s") and not w.endswith("ss") else w for w in words)
norm = norm_before

sys.stdout.reconfigure(encoding="utf-8")
rd = lambda p: list(csv.DictReader(open(p, newline="", encoding="utf-8")))
index = rd(os.path.join(ROOT, "anzsco_v12_index.csv"))
cw = {r["occupation_code"]: r for r in rd(os.path.join(ROOT, "out", "crosswalk_tahatu_anzsco.csv"))}
tah = rd(os.path.join(ROOT, "out", "dim_tahatu_occupation.csv"))
mbie = {r["anzsco_code"] for r in rd(os.path.join(ROOT, "out", "dim_occupation.csv"))}
pub_tier = {o["code"]: o["mapping_tier"] for o in json.load(open(os.path.join(ROOT, "build", "data", "occupations.json"), encoding="utf-8"))}

FOLD = str.maketrans("āēīōūĀĒĪŌŪ", "aeiouAEIOU")
MAC = re.compile("[āēīōūĀĒĪŌŪ]")
bagkey = lambda n: frozenset(w for w in n if w not in STOP)
pool = [r for r in index if "(" not in r["title"] and ")" not in r["title"]]


def resolve(fold):
    nz = norm_now if fold else norm_before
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
        alts = [a.strip() for a in t["alt_titles_en"].split("|") if a.strip()]
        main_hits, how = lookup(title)
        alt_ev = []
        for a in alts:
            h, _ = lookup(a)
            alt_ev += [(a, r) for r in h]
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
                       alts=alts, cur=row["anzsco_code"] or ("NONE/" + row["absent_code"]), method=row["method"],
                       alt_ugs=Counter(r["unit_group"] for _, r in alt_ev))
    return res


# control 2: the committed fold is this experiment's fold, on every title either matcher sees
alltitles = [r["title"] for r in index] + [t["title_en"] for t in tah] + [a for t in tah for a in t["alt_titles_en"].split("|")]
print("control: norm() vs fold-then-old-norm differences:", sum(norm_now(x) != norm_before(x.translate(FOLD)) for x in alltitles), "of", len(alltitles))
B, M = resolve(False), resolve(True)
print("control: base vs committed index_agrees mismatches:", sum(B[oc]["agrees"] != cw[oc]["index_agrees"] for oc in cw))
print("index titles with a macron:", sum(bool(MAC.search(r["title"])) for r in index))
# does folding merge any two index titles that were distinct before? (it cannot if the index has no macrons; check anyway)
before = defaultdict(set); after = defaultdict(set)
for r in pool:
    before[norm(r["title"])].add(r["unit_group"]); after[norm_now(r["title"])].add(r["unit_group"])
print("index norm keys before / after folding:", len(before), len(after),
      " keys spanning >1 group before / after:", sum(len(v) > 1 for v in before.values()), sum(len(v) > 1 for v in after.values()))

mac_main = [t for t in tah if MAC.search(t["title_en"])]
mac_alt_rows = [t for t in tah if MAC.search(t["alt_titles_en"])]
mac_alt_titles = [a for t in tah for a in t["alt_titles_en"].split("|") if MAC.search(a)]
print(f"\nmain titles with a macron: {len(mac_main)} ({Counter(t['occupation_code'][0] for t in mac_main)})")
print(f"alt titles with a macron: {len(mac_alt_titles)} in {len(mac_alt_rows)} rows ({Counter(t['occupation_code'][0] for t in mac_alt_rows)})")
others = Counter(ch for t in tah for s in [t["title_en"], t["alt_titles_en"]] for ch in s if ord(ch) > 127 and not MAC.match(ch))
print("other non-ASCII characters in titles / alt titles:", dict(others))

print("\n=== rows whose status, group or index_agrees changes ===")
changed = [oc for oc in cw if (B[oc]["status"], B[oc]["ug"], B[oc]["agrees"], dict(B[oc]["alt_ugs"])) != (M[oc]["status"], M[oc]["ug"], M[oc]["agrees"], dict(M[oc]["alt_ugs"]))]
for oc in changed:
    b, m = B[oc], M[oc]
    print(f"{oc} {m['title']} | {m['method']} cur {m['cur']} | {b['status']} {b['ug']} {b['agrees']} -> {m['status']} {m['ug']} consistent={m['consistent']} {m['agrees']}"
          f" | alt groups {dict(b['alt_ugs'])} -> {dict(m['alt_ugs'])} | hits: " + " || ".join(f'{a} ~ {r["occupation_code"]} {r["title"]} ({r["title_type"]})' for a, r in m["hits"][:6]))
print("index_agrees changes:", dict(Counter((B[oc]["agrees"], M[oc]["agrees"]) for oc in cw if B[oc]["agrees"] != M[oc]["agrees"])))
print("new conflicts:", [oc for oc in cw if M[oc]["status"].startswith("conflict") and not B[oc]["status"].startswith("conflict")])
tier = lambda oc, a: 1 if cw[oc]["method"] in ("deterministic", "manual") else (2 if a == "true" else 3)
print("tiers base:", dict(sorted(Counter(tier(oc, B[oc]["agrees"]) for oc in pub_tier).items())),
      " folded:", dict(sorted(Counter(tier(oc, M[oc]["agrees"]) for oc in pub_tier).items())))

print("\n=== macron alt titles: lookup before / after folding ===")
for t in mac_alt_rows:
    for a in [a.strip() for a in t["alt_titles_en"].split("|") if MAC.search(a)]:
        print(f"{t['occupation_code']} {t['title_en']} | alt '{a}' | norm {norm_before(a)} -> {norm_now(a)}")

print("\n=== positive control: a macron spelling of two index titles ===")
keys = {norm(r["title"]) for r in pool}
print("pool titles containing Maori:", [(r["unit_group"], r["title"]) for r in pool if "maori" in norm(r["title"])])
for s_ in ("Māori Liaison Adviser", "Traditional Māori Health Practitioner"):
    print(f"{s_!r}: unfolded hit {norm_before(s_) in keys}, folded hit {norm_now(s_) in keys}")
