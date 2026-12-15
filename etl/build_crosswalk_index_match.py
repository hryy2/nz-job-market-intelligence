#!/usr/bin/env python3
"""REPORT ONLY: Tahatu -> ANZSCO lookup against the full ABS title index.

Extends build_crosswalk_deterministic.py (1,032 principal titles, Tahatu main
title only) in two directions:
  * ANZSCO side: all 3,208 index titles -- principal (P), alternative (A),
    specialisation (S), nec-category (N) -- from anzsco_v12_index.csv
  * Tahatu side: alt_titles_en as well as the main title

Same normalisation and the same no-parenthesis rule as the deterministic
matcher: index titles that still contain parentheses (after the (P)/(A)/(S)/(N)
and (Aus)/(NZ) index markers were split off) are excluded from the pool.

Resolution order per Tahatu row (first rule that applies wins):
  title_exact     main title == an index title; all hits in one unit group
  title_bag       main title, same word set (stopwords ignored), one index occupation
  alt_unanimous   no main-title hit; every alt-title hit lands in one unit group
  conflict_*      hits span more than one unit group -> needs judgment
  none            nothing hit

This script never edits the crosswalk.
Usage: python3 -I etl/build_crosswalk_index_match.py [project_root]
Output: out/crosswalk_index_check.csv
"""
import csv
import os
import sys
from collections import Counter, defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from verify_anzsco_occupations import load_and_verify  # noqa: E402
from build_crosswalk_deterministic import STOP, build_matcher, norm  # noqa: E402


def bagkey(n):
    return frozenset(w for w in n if w not in STOP)


def main(root):
    occ, units, mbie = load_and_verify(root)
    with open(os.path.join(root, "anzsco_v12_index.csv"), newline="", encoding="utf-8") as f:
        index = list(csv.DictReader(f))
    pool = [r for r in index if "(" not in r["title"] and ")" not in r["title"]]
    exact, bag = defaultdict(list), defaultdict(list)
    for r in pool:
        n = norm(r["title"])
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

    rd = lambda p: list(csv.DictReader(open(p, newline="", encoding="utf-8")))
    cw = {r["occupation_code"]: r for r in rd(os.path.join(root, "out", "crosswalk_tahatu_anzsco.csv"))}
    tah = rd(os.path.join(root, "out", "dim_tahatu_occupation.csv"))
    assert len(cw) == len(tah) == 854

    old_match = build_matcher(occ)   # baseline: 1,032 principal titles, main title only

    out = []
    for t in tah:
        oc, title = t["occupation_code"], t["title_en"]
        alts = [a.strip() for a in t["alt_titles_en"].split("|") if a.strip()]

        main_hits, main_how = lookup(title)
        alt_ev = []
        for a in alts:
            h, how = lookup(a)
            for r in h:
                alt_ev.append((a, how, r))
        alt_ugs = Counter(r["unit_group"] for _, _, r in alt_ev)

        status, ug, ev = "none", "", []
        if main_hits:
            ugs = {r["unit_group"] for r in main_hits}
            ev = [f'title~{r["occupation_code"]} {r["title"]} ({r["title_type"]})' for r in main_hits]
            if len(ugs) == 1:
                status, ug = f"title_{main_how}", ugs.pop()
            else:
                status = "conflict_title"
        elif alt_ev:
            ev = [f'alt "{a}"~{r["occupation_code"]} {r["title"]} ({r["title_type"]})' for a, _, r in alt_ev]
            if len(alt_ugs) == 1:
                status, ug = "alt_unanimous", next(iter(alt_ugs))
            else:
                status = "conflict_alt"

        row = cw[oc]
        cur_code, cur_abs = row["anzsco_code"], row["absent_code"]
        exp_code, exp_abs, consistent = "", "", ""
        if ug:
            exp_code, exp_abs = (ug, "") if ug in mbie else ("", ug)
            consistent = "yes" if (cur_code, cur_abs) == (exp_code, exp_abs) else "no"
        old_hits, _ = old_match(title)
        out.append({
            "occupation_code": oc, "tahatu_title": title, "status": status,
            "resolved_unit_group": ug,
            "alt_titles_hit": len({a for a, _, _ in alt_ev}), "alt_titles_total": len(alts),
            "alt_unit_groups": ";".join(f"{k}x{v}" for k, v in alt_ugs.most_common()),
            "alt_disagrees_with_title": "yes" if ug and status.startswith("title") and set(alt_ugs) - {ug} else "",
            "in_old_baseline": "yes" if old_hits else "",
            "current_anzsco_code": cur_code, "current_absent_code": cur_abs,
            "current_confidence": row["confidence"], "reviewed": row["reviewed"],
            "expected_anzsco_code": exp_code, "expected_absent_code": exp_abs,
            "consistent": consistent, "evidence": " || ".join(ev[:8]),
        })

    dst = os.path.join(root, "out", "crosswalk_index_check.csv")
    with open(dst, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0]))
        w.writeheader()
        w.writerows(out)

    st = Counter(r["status"] for r in out)
    print(f"index pool: {len(pool)} of {len(index)} titles (parenthesised excluded)")
    print("status:", dict(st))
    res = [r for r in out if r["resolved_unit_group"]]
    print(f"resolved: {len(res)}  (old baseline rows among them: {sum(1 for r in res if r['in_old_baseline'])}, "
          f"old baseline total: {sum(1 for r in out if r['in_old_baseline'])})")
    print(f"inconsistent with current: {sum(1 for r in res if r['consistent'] == 'no')}")
    print(f"wrote {dst}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
