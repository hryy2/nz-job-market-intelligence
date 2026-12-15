#!/usr/bin/env python3
"""ABS ANZSCO v1.2 title index (.xls) -> anzsco_v12_index.csv, with hard checks.

Source: ABS Cat. no. 1220.0, "Index of Principal Titles, Alternative Titles and
Specialisations" v3 (26 June 2013), sheet "Table 2: Numerical (code) order".
Each title ends with a type marker: (P) principal, (A) alternative,
(S) specialisation, (N) occupation in an nec category; some also carry a
country marker (Aus) / (NZ). Only these index markers are split off into their
own columns; any other parentheses stay in the title untouched.

Usage: python3 -I etl/build_anzsco_index.py [project_root]
"""
import csv
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from xls_reader import read_xls  # noqa: E402
from verify_anzsco_occupations import load_and_verify  # noqa: E402

XLS = "12200 ANZSCO Version 1.2 Index of Principal Titles, Alternative Titles and Specialisations v3.xls"
MARK = re.compile(r"^(.*?)(?: \((Aus|NZ)\))? \(([PASN])\)$")


def parse_sheet(grid):
    rows = []
    hdr = next(i for i, r in enumerate(grid) if r[:2] == ["Code", "Title"])
    for r in grid[hdr + 1:]:
        code, title = r[0], r[1]
        if code == "" and title == "":
            continue
        if code == "" and str(title).startswith("Key:"):
            continue
        if isinstance(code, str) and code.startswith("©") and title == "":
            continue   # copyright footer
        assert isinstance(code, (int, float)) and code == int(code), f"bad code {code!r} ({title!r})"
        code = str(int(code))
        title = title.strip()
        m = MARK.match(title)
        assert m, f"no type marker: {code} {title!r}"
        rows.append((code, m.group(1), m.group(3), m.group(2) or ""))
    return rows


def load_index(root):
    book = read_xls(os.path.join(root, XLS))
    t2 = parse_sheet(book["Table 2"])
    t1 = parse_sheet(book["Table 1"])
    return t1, t2


def main(root):
    occ, units, mbie = load_and_verify(root)
    occ6 = {r["Occupation.Code"]: r for r in occ}
    t1, t2 = load_index(root)

    # --- hard checks ---
    assert all(len(c) == 6 and c.isdigit() for c, *_ in t2)
    unknown = sorted({c for c, *_ in t2} - set(occ6))
    assert not unknown, f"index codes not in the 1,032 occupations: {unknown[:20]}"
    # One (P) per occupation, or exactly one (Aus) + one (NZ) (P) whose combined
    # form "A (Aus) \ B (NZ)" is the occupation-table title.
    by_code = {}
    for c, t, typ, cty in t2:
        if typ == "P":
            by_code.setdefault(c, []).append((t, cty))
    principals, split = {}, 0
    for c, ps in by_code.items():
        if len(ps) == 1:
            principals[c] = ps[0][0] + (f" ({ps[0][1]})" if ps[0][1] else "")
        else:
            d = dict((cty, t) for t, cty in ps)
            assert len(ps) == 2 and set(d) == {"Aus", "NZ"}, f"{c}: bad principal set {ps}"
            principals[c] = f"{d['Aus']} (Aus) \\ {d['NZ']} (NZ)"
            split += 1
    print(f"  occupations with separate Aus/NZ principal titles: {split}")
    missing_p = sorted(set(occ6) - set(principals))
    # every occupation without a (P) entry must be a retired code, except
    # 721112 Logging Plant Operator, which ABS lists only via its specialisations
    unexpected = [c for c in missing_p
                  if not occ6[c]["Occupation"].startswith("code retired") and c != "721112"]
    assert not unexpected, f"live occupations missing a (P) title: {unexpected}"
    title_diff = [(c, principals[c], occ6[c]["Occupation"]) for c in principals
                  if principals[c] != occ6[c]["Occupation"]]

    s1, s2 = set(t1), set(t2)
    print(f"Table 2 entries: {len(t2)} ({len(s2)} distinct); Table 1 entries: {len(t1)} ({len(s1)} distinct)")
    print(f"  only in Table 1: {len(s1 - s2)}; only in Table 2: {len(s2 - s1)}")
    for e in sorted(s1 - s2)[:10]:
        print("    T1 only:", e)
    for e in sorted(s2 - s1)[:10]:
        print("    T2 only:", e)
    from collections import Counter
    print("  by type:", dict(Counter(typ for _, _, typ, _ in s2)))
    print("  country-marked:", dict(Counter(cty for *_, cty in s2 if cty)))
    print(f"  occupations with a (P) title: {len(principals)} / {len(occ6)}; missing (P): {missing_p[:10]}")
    print(f"  (P) title != occupation-table title: {len(title_diff)}")
    for d in title_diff[:15]:
        print("    ", d)

    dst = os.path.join(root, "anzsco_v12_index.csv")
    with open(dst, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["occupation_code", "unit_group", "title", "title_type", "country"])
        # Table 2 (code order) is canonical: Table 1 has 5 typo-level variants
        for c, t, typ, cty in sorted(s2, key=lambda e: (e[0], "PANS".index(e[2]), e[1])):
            w.writerow([c, c[:4], t, typ, cty])
    print(f"wrote {dst}: {len(s2)} rows (Table 2)")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
