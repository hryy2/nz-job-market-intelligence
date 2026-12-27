"""Parenthesised ABS index titles: what including them in the index matcher's pool would change (2026-12-27).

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

Variants:
  base   current rule: titles with parentheses excluded (the control)
  whole  (i)  all 3,208 titles, parenthesised ones as the whole string
  strip  (ii) all 3,208, parenthesised part(s) removed from those titles

Usage: python -I scripts/experiments/paren_pool.py [repo_root] [changed_rows.csv]
  changed_rows.csv (optional) lists every row whose status, group or index_agrees changes;
  give a path outside the repository (a scratch directory).
"""
import csv, json, os, re, sys
from collections import Counter, defaultdict

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[2] if len(sys.argv) > 2 else None
if OUT and os.path.abspath(OUT).startswith(os.path.abspath(ROOT) + os.sep):
    sys.exit('paren_pool: write the changed-rows file outside the repository')
sys.path.insert(0, os.path.join(ROOT, "etl"))
from build_crosswalk_deterministic import STOP, norm  # same normalisation as the matcher

sys.stdout.reconfigure(encoding="utf-8")
rd = lambda p: list(csv.DictReader(open(p, newline="", encoding="utf-8")))
index = rd(os.path.join(ROOT, "anzsco_v12_index.csv"))
cw = {r["occupation_code"]: r for r in rd(os.path.join(ROOT, "out", "crosswalk_tahatu_anzsco.csv"))}
tah = rd(os.path.join(ROOT, "out", "dim_tahatu_occupation.csv"))
mbie = {r["anzsco_code"] for r in rd(os.path.join(ROOT, "out", "dim_occupation.csv"))}
listing = json.load(open(os.path.join(ROOT, "build", "data", "occupations.json"), encoding="utf-8"))
pub_tier = {o["code"]: o["mapping_tier"] for o in listing}

has_paren = lambda t: "(" in t or ")" in t
strip = lambda t: re.sub(r"\s*\([^)]*\)", "", t).strip()
bagkey = lambda n: frozenset(w for w in n if w not in STOP)


def pool_for(variant):
    if variant == "base":
        return [dict(r, mtitle=r["title"]) for r in index if not has_paren(r["title"])]
    if variant == "whole":
        return [dict(r, mtitle=r["title"]) for r in index]
    if variant == "strip":
        return [dict(r, mtitle=strip(r["title"]) if has_paren(r["title"]) else r["title"]) for r in index]


def resolve(variant):
    pool = pool_for(variant)
    exact, bag = defaultdict(list), defaultdict(list)
    for r in pool:
        n = norm(r["mtitle"])
        exact[n].append(r)
        bag[bagkey(n)].append(r)

    def lookup(name):
        n = norm(name)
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
            hits = main_hits
            status, ug = (f"title_{how}", ugs.pop()) if len(ugs) == 1 else ("conflict_title", "")
        elif alt_ev:
            ugs = {r["unit_group"] for _, r in alt_ev}
            hits = [r for _, r in alt_ev]
            status, ug = ("alt_unanimous", ugs.pop()) if len(ugs) == 1 else ("conflict_alt", "")
        row = cw[oc]
        cur = (row["anzsco_code"], row["absent_code"])
        consistent = ""
        if ug:
            exp = (ug, "") if ug in mbie else ("", ug)
            consistent = "yes" if cur == exp else "no"
        agrees = "true" if status in ("title_exact", "title_bag") and consistent == "yes" else "false"
        paren_hit = any(has_paren(r["title"]) for r in hits)
        res[oc] = dict(status=status, ug=ug, consistent=consistent, agrees=agrees, hits=hits,
                       paren_hit=paren_hit, title=title, method=row["method"],
                       cur=row["anzsco_code"] or ("NONE/" + row["absent_code"]))
    return res


def tier(method, agrees):
    if method in ("deterministic", "manual"):
        return 1
    return 2 if agrees == "true" else 3


R = {v: resolve(v) for v in ("base", "whole", "strip")}

# control: base must reproduce the committed index_agrees row by row, and the published tiers
mism = [oc for oc in cw if R["base"][oc]["agrees"] != cw[oc]["index_agrees"]]
print("control: base vs committed index_agrees mismatches:", len(mism))
tmis = [oc for oc in pub_tier if tier(cw[oc]["method"], cw[oc]["index_agrees"]) != pub_tier[oc]]
print("control: tier formula vs published mapping_tier mismatches:", len(tmis))
print("published tiers now:", dict(sorted(Counter(pub_tier.values()).items())))
print("pool sizes:", {v: len(pool_for(v)) for v in R}, " parenthesised:", sum(has_paren(r["title"]) for r in index))

none247 = [oc for oc, r in R["base"].items() if r["status"] == "none"]
print("\nbase none:", len(none247))
rows = []
for v in ("whole", "strip"):
    print(f"\n===== variant {v} =====")
    r = R[v]
    st = Counter(r[oc]["status"] for oc in none247)
    print("[1] the 247 base-none rows now:", dict(st))
    hit = [oc for oc in none247 if r[oc]["status"] != "none"]
    print("    any hit:", len(hit), " K among them:", sum(oc.startswith("K") for oc in hit))
    for s in ("title_exact", "title_bag", "alt_unanimous"):
        c = Counter(r[oc]["consistent"] for oc in none247 if r[oc]["status"] == s)
        print(f"[2] {s}: consistent yes {c['yes']}, no {c['no']}")
    print("    conflicts (no single group):", sum(r[oc]["status"].startswith("conflict") for oc in none247))
    # whole-file effect on index_agrees
    flips = Counter((R["base"][oc]["agrees"], r[oc]["agrees"]) for oc in cw)
    print("index_agrees base->variant over all 854:", dict(flips))
    st_change = Counter((R["base"][oc]["status"], r[oc]["status"]) for oc in cw if R["base"][oc]["status"] != r[oc]["status"])
    print("status changes over all 854:", dict(st_change))
    # [3] tiers, published only
    t_all = Counter(tier(cw[oc]["method"], r[oc]["agrees"]) for oc in pub_tier)
    t_only247 = Counter(tier(cw[oc]["method"], r[oc]["agrees"] if oc in none247 else cw[oc]["index_agrees"]) for oc in pub_tier)
    print("[3] tiers if only the 247 take the new index_agrees:", dict(sorted(t_only247.items())))
    print("[3] tiers if the whole crosswalk is re-matched:", dict(sorted(t_all.items())))
    for oc in sorted(cw):
        b, x = R["base"][oc], r[oc]
        if (b["status"], b["ug"], b["agrees"]) != (x["status"], x["ug"], x["agrees"]):
            rows.append([v, oc, x["title"], x["method"], x["cur"], b["status"], b["agrees"], x["status"], x["ug"],
                         x["consistent"], x["agrees"],
                         " || ".join(f'{h["occupation_code"]} {h["title"]}' for h in x["hits"][:6])])
if OUT:
    with open(OUT, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["variant", "occupation_code", "title", "method", "current", "base_status", "base_agrees",
                    "new_status", "new_group", "consistent", "new_agrees", "index_hits"])
        w.writerows(rows)
print("\nchanged rows:", len(rows), f"(written to {OUT})" if OUT else "(pass a path to list them)")

# [4] collisions created by stripping: stripped form equals (norm) a title in another unit group
print("\n===== [4] collisions from stripping =====")
by_norm = defaultdict(set)
for r in pool_for("strip"):
    by_norm[norm(r["mtitle"])].add(r["unit_group"])
paren = [r for r in index if has_paren(r["title"])]
coll = [r for r in paren if len(by_norm[norm(strip(r["title"]))]) > 1]
print("parenthesised titles whose stripped form is shared with another unit group:", len(coll), "of", len(paren))
keys = Counter(norm(strip(r["title"])) for r in coll)
print("distinct stripped forms that span >1 unit group:", len(keys))
for k, _ in keys.most_common(25):
    ents = [r for r in pool_for("strip") if norm(r["mtitle"]) == k]
    print("  ", " ".join(k), "->", "; ".join(f'{e["unit_group"]} {e["title"]}' for e in ents[:6]))
