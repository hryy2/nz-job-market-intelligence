#!/usr/bin/env python3
"""Deterministic crosswalk check (CROSSWALK_FIX_SPEC §4).

Matches the 854 Tahatu titles against the 1,032 ANZSCO v1.2 six-digit
occupation titles, derives the expected unit group for each hit, and compares
it with the current value in out/crosswalk_tahatu_anzsco.csv.

This script only REPORTS. It never edits the crosswalk.

Normalisation: NFC -> fold macron vowels to the base letter (ā -> a, ...) ->
delete apostrophes (' ‘ ’), which sit inside a word and are not separators
("Driller's" -> "drillers") -> assert every letter left is a-z (anything else
stops the run, naming the character and the title) -> lowercase -> non-letters
become separators -> per-word de-pluralise trailing 's' (not 'ss') -> assert no
word came out empty. Parentheses are NOT stripped on either
side; ANZSCO titles containing parentheses are excluded from the pool
(stripping them creates false matches, e.g. 'Sales Representative (Industrial
Products)' -> 'sales representative').

  Tier 1  exact: normalised word sequence identical
  Tier 2  bag-of-words: same word set ignoring and/or/of/the/a/nec/nfd,
          and exactly one ANZSCO occupation hits

Usage: python3 -I etl/build_crosswalk_deterministic.py [project_root] [crosswalk_csv]
Output: out/crosswalk_deterministic_check.csv
"""
import csv
import os
import re
import sys
import unicodedata
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from verify_anzsco_occupations import load_and_verify  # noqa: E402

STOP = {"and", "or", "of", "the", "a", "nec", "nfd"}


# Macron vowels (te reo Māori) fold to the base letter, so Tahatū's "Māori" meets the index's
# "Maori" instead of splitting into "m" + "ori" (CROSSWALK_FIX_SPEC §4). NFC first, so a macron
# written as a + combining U+0304 folds too.
MACRONS = str.maketrans("āēīōūĀĒĪŌŪ", "aeiouAEIOU")
APOSTROPHES = str.maketrans("", "", "'\u2018\u2019")   # ' ‘ ’ deleted


def norm(title):
    # An apostrophe is part of the word it sits in. As a separator it left a lone 's' that
    # de-pluralised to '', which kept "Assistant driller" from matching "Driller's Assistant".
    s = unicodedata.normalize("NFC", title).translate(MACRONS).translate(APOSTROPHES)
    # After folding, every letter must be a-z. Anything else (another accented letter, a
    # leftover combining mark) would silently become a word boundary below, so stop and name
    # it. Punctuation and spaces are not letters, and become separators.
    odd = sorted({ch for ch in s if (ch.isalpha() and not ("a" <= ch.lower() <= "z"))
                  or unicodedata.category(ch).startswith("M")})
    if odd:
        raise AssertionError(
            "norm(): " + ", ".join(f"{c!r} (U+{ord(c):04X} {unicodedata.name(c, '?')})" for c in odd)
            + f" in title {title!r} is not a-z after macron folding. Decide how to treat it here "
              "(fold it or reject it), do not let it split the word.")
    words = re.sub(r"[^a-z]+", " ", s.lower()).split()
    out = tuple(w[:-1] if w.endswith("s") and not w.endswith("ss") else w for w in words)
    # An empty word is part of the key on both sides, so it silently blocks a match.
    if "" in out:
        raise AssertionError(
            f"norm(): title {title!r} normalised to {out!r}, which has an empty word. Find which "
            "step produced it (a lone 's' left by de-pluralising?) and fix that step here.")
    return out


def build_matcher(occ):
    """Return match(title) -> (hits, tier); hits is [] when nothing matches."""
    pool = [r for r in occ if "(" not in r["Occupation"] and ")" not in r["Occupation"]]
    exact = defaultdict(list)
    bag = defaultdict(list)
    for r in pool:
        n = norm(r["Occupation"])
        exact[n].append(r)
        bag[frozenset(w for w in n if w not in STOP)].append(r)

    def match(title):
        n = norm(title)
        hits = exact.get(n, [])
        if hits:
            return hits, "1_exact"
        b = bag.get(frozenset(w for w in n if w not in STOP), [])
        return (b, "2_bag") if len(b) == 1 else ([], None)

    match.pool_size = len(pool)
    return match


def main(root, cw_path):
    occ, units, mbie = load_and_verify(root)
    match = build_matcher(occ)

    with open(cw_path, newline="", encoding="utf-8") as f:
        cw = list(csv.DictReader(f))

    out, ambiguous_t1 = [], []
    for row in cw:
        hits, tier = match(row["tahatu_title"])
        if not hits:
            continue
        unit_groups = {h["Unit.Group.Code"] for h in hits}
        if len(unit_groups) != 1:
            ambiguous_t1.append((row["occupation_code"], row["tahatu_title"],
                                 sorted(unit_groups)))
            continue
        h = hits[0]
        ug = h["Unit.Group.Code"]
        in_menu = ug in mbie
        exp_code, exp_absent = (ug, "") if in_menu else ("", ug)
        cur_code = row["anzsco_code"].strip()
        cur_code = "" if cur_code.upper() == "NONE" else cur_code
        cur_absent = row["absent_code"].strip()
        consistent = (cur_code == exp_code and cur_absent == exp_absent)
        out.append({
            "occupation_code": row["occupation_code"],
            "tahatu_title": row["tahatu_title"],
            "tier": tier,
            "anzsco6_code": h["Occupation.Code"],
            "anzsco6_title": h["Occupation"],
            "unit_group": ug,
            "in_mbie_menu": "yes" if in_menu else "no",
            "current_anzsco_code": cur_code,
            "current_absent_code": cur_absent,
            "expected_anzsco_code": exp_code,
            "expected_absent_code": exp_absent,
            "consistent": "yes" if consistent else "no",
        })

    dst = os.path.join(root, "out", "crosswalk_deterministic_check.csv")
    with open(dst, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0].keys()))
        w.writeheader()
        w.writerows(out)

    t1 = sum(1 for r in out if r["tier"] == "1_exact")
    t2 = sum(1 for r in out if r["tier"] == "2_bag")
    bad = [r for r in out if r["consistent"] == "no"]
    print(f"pool: {match.pool_size} ANZSCO occupations (parenthesised titles excluded)")
    print(f"hits: {len(out)}  (tier1 exact {t1}, tier2 bag {t2})")
    if ambiguous_t1:
        print(f"skipped, hits span >1 unit group: {ambiguous_t1}")
    print(f"inconsistent with current crosswalk: {len(bad)}")
    for r in bad:
        print(f"  {r['occupation_code']} {r['tahatu_title']!r}: current "
              f"{r['current_anzsco_code'] or 'NONE'}/{r['current_absent_code'] or '-'} "
              f"-> expected {r['expected_anzsco_code'] or 'NONE'}/"
              f"{r['expected_absent_code'] or '-'}  ({r['anzsco6_code']} {r['anzsco6_title']}, {r['tier']})")
    print(f"wrote {dst}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")  # so norm()'s error shows the title as written
    root = sys.argv[1] if len(sys.argv) > 1 else "."
    cw = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, "out", "crosswalk_tahatu_anzsco.csv")
    main(root, cw)
