#!/usr/bin/env python3
"""Hard checks on the third-party ANZSCO v1.2 occupation table (CROSSWALK_FIX_SPEC §2).

anzsco_v12_occupations.csv comes from the nzherald/ANZSCO R package
(inst/extdata/anzsco.csv, generated from ABS 1220.0 ANZSCO v1.2 Structure v3.xls).
A third-party source is not authoritative by itself; these assertions are the
only reason we trust it. Do not delete them or downgrade them to warnings.

Usage: python3 -I etl/verify_anzsco_occupations.py [project_root]
"""
import csv
import os
import sys


def load_and_verify(root):
    occ_path = os.path.join(root, "anzsco_v12_occupations.csv")
    dim_path = os.path.join(root, "out", "dim_occupation.csv")

    with open(occ_path, newline="", encoding="utf-8") as f:
        occ = list(csv.DictReader(f))
    with open(dim_path, newline="", encoding="utf-8") as f:
        mbie = {r["anzsco_code"] for r in csv.DictReader(f)}

    units = {r["Unit.Group.Code"] for r in occ}
    minors = {r["Minor.Group.Code"] for r in occ}
    majors = {r["Major.Group.Code"] for r in occ}

    assert len(units) == 358, f"unit groups: {len(units)} != 358"
    assert len(minors) == 97, f"minor groups: {len(minors)} != 97"
    assert len(majors) == 8, f"major groups: {len(majors)} != 8"
    assert len(mbie) == 250, f"dim_occupation codes: {len(mbie)} != 250"
    missing = sorted(mbie - units)
    assert not missing, f"MBIE codes not in ANZSCO unit groups: {missing}"
    bad = sorted(u for u in units if not (len(u) == 4 and u.isdigit()))
    assert not bad, f"non 4-digit unit group codes: {bad}"
    return occ, units, mbie


if __name__ == "__main__":
    root = sys.argv[1] if len(sys.argv) > 1 else "."
    occ, units, mbie = load_and_verify(root)
    print(f"OK: {len(occ)} occupations, {len(units)} unit groups, "
          f"all {len(mbie)} MBIE codes present, all codes 4-digit")
