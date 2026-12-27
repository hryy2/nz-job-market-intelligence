#!/usr/bin/env python3
"""Tahatu -> ANZSCO lookup against the full ABS title index (report + index_agrees).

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

Writes three columns into the crosswalk and changes nothing else in it:
  index_agrees = "true" when the MAIN-title tier (title_exact / title_bag)
  resolves to exactly the row's current code (anzsco_code, or absent_code for
  NONE rows); "false" otherwise -- no hit, a conflict, a different group, or
  only alt-title evidence (alt titles are related jobs, not synonyms).
  It means the ABS title index independently agrees on the title. It is NOT
  description-level verification and must never be used to set
  method=deterministic.
  index_status = what the MAIN title found, for the page (alt titles never count):
    same            the main title resolves to the row's current group (index_agrees true)
    other           the main title resolves to one different group
    no_title_match  the main title matched no index title (status none, alt_*, conflict_alt)
  A main title that hits more than one group (conflict_title, none so far) stops the
  run: it fits none of the three, so decide how the page should show it first.
  index_group = the unit group the main title resolves to, for same and other; blank
  for no_title_match.
crosswalk_llm.py merge blanks all three; re-run this script.

Writes two files, both or neither: each goes to a temp file first, both are read back and
checked, and only then are they swapped in (os.replace), the crosswalk first and the report
second. If the report cannot be swapped in (on Windows, most likely because it is open in another
program), the crosswalk is put back from the bytes read at the start, so neither file changes.
Only if that restore also fails can the two disagree; the error then says which file holds what.
A failure at any earlier step changes neither file. Temp files are removed either way.

Usage: python3 -I etl/build_crosswalk_index_match.py [project_root]
Output: out/crosswalk_index_check.csv (report), index_agrees in
        out/crosswalk_tahatu_anzsco.csv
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

    # ---- index_agrees / index_status / index_group: the only columns this script writes into the crosswalk ----
    agrees = {r["occupation_code"]: ("true" if r["status"] in ("title_exact", "title_bag")
                                     and r["consistent"] == "yes" else "false") for r in out}
    conflict_title = [r["occupation_code"] for r in out if r["status"] == "conflict_title"]
    assert not conflict_title, (
        f"main title hits more than one unit group in {conflict_title}: index_status has no value "
        "for this (same / other / no_title_match). Decide how the page should show it, then add it here.")
    index_status, index_group = {}, {}
    for r in out:
        oc = r["occupation_code"]
        if r["status"] in ("title_exact", "title_bag"):
            index_status[oc] = "same" if r["consistent"] == "yes" else "other"
            index_group[oc] = r["resolved_unit_group"]
        else:
            index_status[oc], index_group[oc] = "no_title_match", ""
        assert (index_status[oc] == "same") == (agrees[oc] == "true"), oc
    NEW = ("index_agrees", "index_status", "index_group")
    cw_path = os.path.join(root, "out", "crosswalk_tahatu_anzsco.csv")
    with open(cw_path, "rb") as f:
        cw_original = f.read()          # to put the crosswalk back if the report cannot be swapped in
    with open(cw_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        fields = list(reader.fieldnames)
        cw_rows = list(reader)
    before = [{k: v for k, v in r.items() if k not in NEW} for r in cw_rows]
    for col in NEW:
        if col not in fields:
            fields.append(col)
    for r in cw_rows:
        oc = r["occupation_code"]
        r["index_agrees"], r["index_status"], r["index_group"] = agrees[oc], index_status[oc], index_group[oc]
    dst = os.path.join(root, "out", "crosswalk_index_check.csv")
    cw_tmp = f"{cw_path}.tmp-{os.getpid()}"
    dst_tmp = f"{dst}.tmp-{os.getpid()}"
    try:
        # both files to temp files, both read back and checked, before either is swapped in
        with open(cw_tmp, "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=fields)
            w.writeheader()
            w.writerows(cw_rows)
        with open(cw_tmp, newline="", encoding="utf-8") as f:
            back = list(csv.DictReader(f))
        assert [{k: v for k, v in r.items() if k not in NEW} for r in back] == before, \
            "index_agrees / index_status / index_group write changed another column"
        assert all(r["index_agrees"] in ("true", "false") for r in back)
        assert all(r["index_status"] in ("same", "other", "no_title_match") for r in back)

        with open(dst_tmp, "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=list(out[0]))
            w.writeheader()
            w.writerows(out)
        with open(dst_tmp, newline="", encoding="utf-8") as f:
            as_written = [{k: "" if v is None else str(v) for k, v in r.items()} for r in out]
            assert [dict(r) for r in csv.DictReader(f)] == as_written, "report changed in the CSV round trip"

        os.replace(cw_tmp, cw_path)
        try:
            os.replace(dst_tmp, dst)
        except BaseException as e:
            try:
                with open(cw_tmp, "wb") as f:
                    f.write(cw_original)
                os.replace(cw_tmp, cw_path)
            except BaseException as restore_error:
                raise RuntimeError(
                    f"the crosswalk {cw_path} now has the NEW index_agrees, but the report {dst} could "
                    f"not be replaced ({e!r}) and the crosswalk could not be put back "
                    f"({restore_error!r}): the report still holds the previous run. Rerun this script.") from e
            raise RuntimeError(f"report {dst} could not be replaced ({e!r}); the crosswalk was put "
                               "back as it was, so neither file changed") from e
    finally:
        for t in (cw_tmp, dst_tmp):
            if os.path.exists(t):
                os.remove(t)

    st = Counter(r["status"] for r in out)
    print(f"index pool: {len(pool)} of {len(index)} titles (parenthesised excluded)")
    print("status:", dict(st))
    res = [r for r in out if r["resolved_unit_group"]]
    print(f"resolved: {len(res)}  (old baseline rows among them: {sum(1 for r in res if r['in_old_baseline'])}, "
          f"old baseline total: {sum(1 for r in out if r['in_old_baseline'])})")
    print(f"inconsistent with current: {sum(1 for r in res if r['consistent'] == 'no')}")
    print(f"wrote {dst}")
    print(f"index_agrees written to {cw_path}: "
          f"true {sum(v == 'true' for v in agrees.values())}, false {sum(v == 'false' for v in agrees.values())}")
    print("index_status:", dict(Counter(index_status.values())))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")  # so norm()'s error shows the title as written
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
