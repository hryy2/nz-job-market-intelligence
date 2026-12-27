#!/usr/bin/env python3
"""Apply the ABS-index tier decisions to the crosswalk (12 rows, reviewed 2026-12-16).

Source of the 12: out/crosswalk_index_check.csv rows where the Tahatu MAIN title
matches an ABS index title but the unit group differs from the current value.
Each was checked by hand against 6-digit evidence and the Tahatu description.

  LOOKUP (9)   index answer accepted. method=deterministic; reason is generated
               from the index entry, so reason and code cannot disagree.
  JUDGED (3)   index answer rejected: the title matches but the work described
               does not. Code kept, method=manual, reason states it is a
               judgement and cites the evidence on both sides.

All 12 get reviewed=true so crosswalk_llm.py merge will not overwrite them.
Re-runnable: each row must be at its old value or already at the target.

Nothing is written unless every check passes: the result goes to a temp file next to the
crosswalk, the checks that read the file back run on that temp file, and only then does it
replace the crosswalk (os.replace). A failure leaves the crosswalk untouched and the temp file
removed.

Usage: python3 -I etl/apply_index_fixes.py [project_root]
"""
import csv
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from verify_anzsco_occupations import load_and_verify  # noqa: E402
from apply_crosswalk_fixes import check_structure  # noqa: E402

TYPE = {"P": "a principal", "A": "an alternative", "S": "a specialisation", "N": "an nec-category"}

# (occupation_code, tahatu_title, old code-or-absent, 6-digit hit, index entry title)
LOOKUP = [
    ("T00230", "Epidemiologist", "2513", "224113", "Epidemiologist"),
    ("T00961", "Glass blower", "7111", "399999", "Glass Blower"),
    ("T00825", "Industrial measurement and control technician", "3123", "342315",
     "Industrial Measurement and Control Technician"),
    ("T00452", "Music therapist", "2726", "252299", "Music Therapist"),
    ("T00210", "Calibration technician", "3129", "311499", "Calibration Technician"),
    ("T00553", "Fire investigator", "3126", "139112", "Fire Investigator"),
    ("T00521", "Health data administrator", "5999", "224213", "Health Data Administrator"),
    ("T00108", "Insurance underwriter", "5996", "611211", "Insurance Underwriter"),
    ("T00542", "Veterinary assistant", "3611", "361311", "Veterinary Assistant"),
]

# (occupation_code, tahatu_title, kept group, 6-digit that supports it,
#  rejected 6-digit hit, rejected entry title, confidence, content evidence)
JUDGED = [
    ("T00229", "Forest manager", "2341", "234113", "133511", "Forest Manager", "high",
     "description and activities are forest science and conservation (protect forests and "
     "wildlife habitats, measure trees, soil and water, plan environmental research); "
     "first alt title is Forester"),
    ("T00883", "Die caster", "7123", "712311", "323412", "Die Caster", "high",
     "description is operating die-casting machines to cast metal parts, alt title "
     "'die casting machine operator'; the ABS entry sits under Toolmaker, i.e. making dies, "
     "a different job with the same name"),
    ("T01085", "Business analyst", "2611", "261111", "224711", "Business Analyst", "medium",
     "ambiguous: activities include documenting requirements and implementing software "
     "solutions (ICT), but alt titles include financial and HR business analyst (non-ICT); "
     "ABS index note 6 cites business analyst as one title used for different occupations"),
]


def check_reasons(rows, occ6):
    """First 'ANZSCO dddddd' cited in reason must sit in the row's own unit group."""
    for r in rows:
        m = re.search(r"ANZSCO (\d{6})", r["reason"])
        assert m, f"{r['occupation_code']}: reason cites no 6-digit code"
        ug = occ6[m.group(1)]["Unit.Group.Code"]
        assert ug in (r["anzsco_code"], r["absent_code"]), \
            f"{r['occupation_code']}: reason cites {m.group(1)} (group {ug}) but row is " \
            f"{r['anzsco_code'] or 'NONE'}/{r['absent_code'] or '-'}"
        if r["method"] == "manual" and r["reason"].startswith("Judgement"):
            rej = re.search(r"rejected index hit (\d{6})", r["reason"])
            assert rej and occ6[rej.group(1)]["Unit.Group.Code"] != ug


def main(root):
    occ, units, mbie = load_and_verify(root)
    occ6 = {r["Occupation.Code"]: r for r in occ}
    with open(os.path.join(root, "anzsco_v12_index.csv"), newline="", encoding="utf-8") as f:
        index = {(r["occupation_code"], r["title"]): r for r in csv.DictReader(f)}
    with open(os.path.join(root, "anzsco_v12_unit_groups.csv"), newline="", encoding="utf-8") as f:
        ug_title = {r["anzsco_code"]: r["anzsco_title"] for r in csv.DictReader(f)}

    path = os.path.join(root, "out", "crosswalk_tahatu_anzsco.csv")
    with open(path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        fields = reader.fieldnames
        rows = list(reader)
    by = {r["occupation_code"]: r for r in rows}
    assert len(by) == 854

    def entry(code6, title):
        e = index.get((code6, title))
        assert e, f"index has no entry {code6} {title!r}"
        return e

    def set_group(r, ug):
        if ug in mbie:
            r.update(anzsco_code=ug, anzsco_title=ug_title[ug], absent_code="")
        else:
            r.update(anzsco_code="", anzsco_title="", absent_code=ug)
        r["major_group"] = ug[0]

    for oc, title, old, code6, etitle in LOOKUP:
        r = by[oc]
        assert r["tahatu_title"] == title
        e = entry(code6, etitle)
        ug = e["unit_group"]
        cur = r["anzsco_code"] or r["absent_code"]
        assert cur in (old, ug), f"{oc}: current {cur} is neither old {old} nor target {ug}"
        assert ug != old
        set_group(r, ug)
        reason = (f'ANZSCO {code6} {occ6[code6]["Occupation"]}: ABS index lists "{etitle}" '
                  f'as {TYPE[e["title_type"]]} title; unit group {ug}')
        if ug not in mbie:
            reason += ", which MBIE does not publish"
        r.update(method="deterministic", confidence="high", reason=reason, reviewed="true")

    for oc, title, keep, code6_keep, code6_hit, etitle, conf, content in JUDGED:
        r = by[oc]
        assert r["tahatu_title"] == title
        assert (r["anzsco_code"] or r["absent_code"]) == keep, f"{oc}: code moved"
        assert occ6[code6_keep]["Unit.Group.Code"] == keep
        e = entry(code6_hit, etitle)
        assert e["unit_group"] != keep
        set_group(r, keep)   # unchanged; recomputes title/major_group consistently
        reason = (f"Judgement, not lookup: kept unit group {keep} "
                  f"(ANZSCO {code6_keep} {occ6[code6_keep]['Occupation']}). Evidence: {content}. "
                  f'Title-only evidence against: rejected index hit {code6_hit} '
                  f'{occ6[code6_hit]["Occupation"]}, which lists "{etitle}" as '
                  f'{TYPE[e["title_type"]]} title (unit group {e["unit_group"]})')
        r.update(method="manual", confidence=conf, reason=reason, reviewed="true")

    touched = [by[t[0]] for t in LOOKUP + JUDGED]
    check_reasons(touched, occ6)

    # write to a temp file, run the read-back checks on it, then swap it in
    tmp = f"{path}.tmp-{os.getpid()}"
    try:
        with open(tmp, "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=fields)
            w.writeheader()
            w.writerows(rows)

        with open(tmp, newline="", encoding="utf-8") as f:
            back = list(csv.DictReader(f))
        a, b, c = check_structure(back)
        check_reasons([r for r in back if r["occupation_code"] in {t[0] for t in LOOKUP + JUDGED}], occ6)
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)
    print(f"applied {len(LOOKUP)} lookup + {len(JUDGED)} judged rows, reviewed=true")
    print(f"structure OK: {a} coded + {b} NONE with absent_code + {c} NONE unclassifiable = {a+b+c}")
    print(f"reviewed rows now: {sum(1 for r in back if r['reviewed'] == 'true')}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
