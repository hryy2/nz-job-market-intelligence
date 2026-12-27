#!/usr/bin/env python3
"""Apply the 15 confirmed crosswalk fixes (CROSSWALK_FIX_SPEC §3).

Titles are looked up from anzsco_v12_unit_groups.csv, never hand-copied.
major_group is derived from the code: anzsco_code[0], or absent_code[0] for NONE rows.
Fixed rows get reviewed=true so crosswalk_llm.py merge will not overwrite them.

Scope: this script owns exactly the 15 rows in FIX_IN_MENU + FIX_ABSENT. Its checks look at
those rows, and assert that every other row is left exactly as read -- including rows that
other steps have reviewed (apply_index_fixes.py's 12), which it must neither count nor judge
by its own reason format. Re-runnable on the crosswalk at any later step: each own row must be
at its old value or already at the fixed one.

Nothing is written unless every check passes: the checks run in memory, the result goes to a
temp file next to the crosswalk, that file is read back and checked again (the CSV round trip),
and only then replaces the crosswalk (os.replace). A failure leaves the crosswalk untouched.

Usage: python3 -I etl/apply_crosswalk_fixes.py [project_root]
"""
import csv
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from verify_anzsco_occupations import load_and_verify  # noqa: E402
from build_crosswalk_deterministic import build_matcher  # noqa: E402

# §3a: move to another code that is in the MBIE menu  (code, title, old, new, 6-digit basis)
FIX_IN_MENU = [
    ("T01137", "Radiation oncologist", "2533", "2539", "253918"),
    ("T01110", "Meat process worker", "8312", "8313", "831311"),
    ("T01098", "Aircraft refueller", "7219", "7331", "733112"),
    ("T00570", "Lifeguard", "4523", "4524", "452414"),
    ("T01140", "Sports development officer", "2726", "4523", "452321"),
    ("T01083", "Train controller", "5912", "7129", "712918"),
    ("T00934", "Pulp and paper mill operator", "7113", "7129", "712916"),
    ("T00613", "Ticket collector and usher", "4319", "8999", "899921"),
]
# §3b: NONE + absent_code  (code, title, old, absent, 6-digit basis)
FIX_ABSENT = [
    ("T00048", "Accommodation manager", "1419", "1413", "141311"),
    ("T00999", "Service station attendant", "6219", "6216", "621611"),
    ("T01021", "Rubbish and recycling collector", "8999", "8996", "899611"),
    ("T00843", "Locksmith", "3232", "3233", "323313"),
    ("T00393", "Visual merchandiser", "3999", "6395", "639511"),
    ("T01134", "Picture framer", "3999", "3942", "394212"),
    ("T00753", "Lagger", "8214", "8219", "821913"),
]


def check_structure(rows):
    """Three rules that together cover every row."""
    a = b = c = 0
    for r in rows:
        ac, ab, mg = r["anzsco_code"], r["absent_code"], r["major_group"]
        if ac:
            assert not ab, f"{r['occupation_code']}: both anzsco_code and absent_code"
            assert mg and mg == ac[0], f"{r['occupation_code']}: major_group {mg!r} != anzsco_code[0]"
            a += 1
        elif ab:
            assert mg and mg == ab[0], f"{r['occupation_code']}: major_group {mg!r} != absent_code[0]"
            b += 1
        else:
            assert mg == "", f"{r['occupation_code']}: no code but major_group {mg!r}"
            c += 1
    assert a + b + c == len(rows)
    return a, b, c


def check_reasons(rows, occ6):
    """The 6-digit code cited in reason must sit in the row's own unit group."""
    for r in rows:
        m = re.match(r"ANZSCO (\d{6}) ", r["reason"])
        assert m, f"{r['occupation_code']}: reason does not cite a 6-digit code: {r['reason']!r}"
        ug = occ6[m.group(1)]["Unit.Group.Code"]
        assert ug in (r["anzsco_code"], r["absent_code"]), \
            f"{r['occupation_code']}: reason cites {m.group(1)} (group {ug}) but row has " \
            f"{r['anzsco_code'] or 'NONE'}/{r['absent_code'] or '-'}"
        assert r["confidence"] == "high" and r["method"] in ("deterministic", "manual")


def main(root):
    occ, units, mbie = load_and_verify(root)
    occ6 = {r["Occupation.Code"]: r for r in occ}
    with open(os.path.join(root, "anzsco_v12_unit_groups.csv"), newline="", encoding="utf-8") as f:
        ug_title = {r["anzsco_code"]: r["anzsco_title"] for r in csv.DictReader(f)}
    assert len(ug_title) == 358

    path = os.path.join(root, "out", "crosswalk_tahatu_anzsco.csv")
    with open(path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        fields = reader.fieldnames
        rows = list(reader)
    by_code = {r["occupation_code"]: r for r in rows}
    assert len(by_code) == len(rows) == 854
    original = {oc: dict(r) for oc, r in by_code.items()}   # as read, to prove other rows untouched
    own = [f[0] for f in FIX_IN_MENU + FIX_ABSENT]
    assert len(set(own)) == len(own), "a row is listed twice"

    match = build_matcher(occ)

    def common(oc, title, old, target, basis, in_menu):
        r = by_code[oc]
        assert r["tahatu_title"] == title, f"{oc}: title {r['tahatu_title']!r} != {title!r}"
        # idempotent: the row is either still at the old code or already at the fixed value
        done = (r["anzsco_code"] == target) if in_menu else (r["absent_code"] == target)
        assert r["anzsco_code"] == old or done, \
            f"{oc}: current code {r['anzsco_code']!r} is neither old {old!r} nor fixed {target!r}"
        b = occ6[basis]
        assert b["Unit.Group.Code"] == target, f"{oc}: {basis} is not in {target}"
        # method: does the deterministic matcher reproduce this exact 6-digit hit?
        hits, _ = match(title)
        found = [h["Occupation.Code"] for h in hits] == [basis]
        # reason is generated from the same lookup that produced the code
        reason = f"ANZSCO {basis} {b['Occupation']} is in unit group {target}"
        if not in_menu:
            reason += ", which MBIE does not publish"
        r.update(method="deterministic" if found else "manual",
                 confidence="high", reason=reason, reviewed="true")
        return r

    for oc, title, old, new, basis in FIX_IN_MENU:
        r = common(oc, title, old, new, basis, True)
        r.update(anzsco_code=new, anzsco_title=ug_title[new], absent_code="",
                 major_group=new[0])
    for oc, title, old, absent, basis in FIX_ABSENT:
        r = common(oc, title, old, absent, basis, False)
        r.update(anzsco_code="", anzsco_title="", absent_code=absent,
                 major_group=absent[0])

    fixed = [by_code[f[0]] for f in FIX_IN_MENU + FIX_ABSENT]
    manual = sorted(r["occupation_code"] for r in fixed if r["method"] == "manual")
    assert manual == ["T00048"], f"expected only T00048 to be manual, got {manual}"
    check_reasons(fixed, occ6)

    # §3c — before writing
    for oc, *_ in FIX_IN_MENU:
        assert by_code[oc]["anzsco_code"] in mbie, f"{oc}: new code not in the 250"
    for oc, *_ in FIX_ABSENT:
        r = by_code[oc]
        assert r["absent_code"] in units, f"{oc}: absent_code not in the 358"
        assert r["absent_code"] not in mbie, f"{oc}: absent_code is in the 250"
        assert r["anzsco_code"] == "" and r["anzsco_title"] == "", f"{oc}: not blank"
    # scope: every own row is reviewed; no other row differs from what was read
    assert all(by_code[oc]["reviewed"] == "true" for oc in own)
    others_changed = [oc for oc, r in by_code.items() if oc not in own and r != original[oc]]
    assert not others_changed, f"rows outside this script's list changed: {others_changed[:10]}"
    a, b, c = check_structure(rows)   # all 854 rows, still before anything is written

    # write to a temp file, read it back, check it, then swap it in
    tmp = f"{path}.tmp-{os.getpid()}"
    try:
        with open(tmp, "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=fields)
            w.writeheader()
            w.writerows(rows)
        with open(tmp, newline="", encoding="utf-8") as f:
            back = list(csv.DictReader(f))
        assert [dict(r) for r in back] == [dict(r) for r in rows], "CSV round trip changed the rows"
        assert check_structure(back) == (a, b, c)
        back_by = {r["occupation_code"]: r for r in back}
        back_fixed = [back_by[oc] for oc in own]
        assert all(back_by[oc] == original[oc] for oc in back_by if oc not in own)
        check_reasons(back_fixed, occ6)
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    mc = {m: sum(1 for r in back_fixed if r["method"] == m) for m in ("deterministic", "manual")}
    print(f"method: {mc}; confidence all high; reason cites a 6-digit code in the row's own group")
    print(f"applied {len(own)} fixes ({len(FIX_IN_MENU)} in-menu, {len(FIX_ABSENT)} NONE+absent), reviewed=true")
    print(f"structure OK: {a} coded + {b} NONE with absent_code + {c} NONE unclassifiable = {a+b+c}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
