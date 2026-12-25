"""README drift check: the hard-coded numbers in README.md, re-derived from the data.

build_data.py calls check() before it writes anything. A number that no longer matches
its data, or an anchor that can no longer be found, stops the build (exit code 1,
nothing written), like every other build_data assertion. A row marked "warn" only
prints a warning and the build goes on.

How it works, so that the check itself cannot drift:

  * FACTS is the only place a value is computed. Each key names its file and what is
    counted there, and its function reads that file (or the data build_data is about to
    write). Nothing here knows what README says.
  * README_CHECKS is the table. Each row is: an anchor (a short, stable piece of README
    text around the number), the FACTS keys its numbers must equal, and a note. A new
    number in README is a new row, not new code (a new kind of number also needs one
    FACTS entry).
  * The anchor finds the number: no line numbers, no free regex over the whole file. In
    an anchor, {n} is a number checked against the row's next FACTS key, {date} is an
    ISO date kept only for the warning text, and {...} is any text on the same line.
    Spaces match any run of whitespace, so re-wrapping a paragraph does not break it.
  * An anchor found nowhere is an error, never a pass: README is still being edited,
    and a reworded sentence must make someone look at the number, not hide it. An
    anchor found more than once is an error too (it does not say which one it means).
  * A number written with d decimals is compared with the fact rounded half-up to d
    decimals, so "78%" matches 78.01 and "1.0%" matches 1.04. Small counts may be
    written as words ("three").

Only numbers that the data determines belong here. Definitions and examples (index
base 100, the 150 / 120 example, the ±5% band, section numbers, the dev port,
NODE_VERSION, URLs, years in quoted notices) and dated records (checked / since /
refreshed dates, Node and npm versions) are not checked: they are true by definition
or true as of their date, and checking them would push someone to "fix" a true record.
"""
import csv
import json
import os
import re
from collections import Counter, defaultdict
from decimal import ROUND_HALF_UP, Decimal

GAP_WINDOW = 8   # "the last eight quarters" / "at least eight consecutive quarters": in the anchors too
PRE_FIX = "out/crosswalk_tahatu_anzsco.pre_fix.csv"
CROSSWALK = "out/crosswalk_tahatu_anzsco.csv"


# ----------------------------------------------------------------- the table ----
# anchor / facts / note [/ level "warn" + message]. Keep anchors short and stable. A number
# that appears in several places in README gets one row per place, each anchor unique: one
# anchor matching several places would let a reworded place drop out of the check unnoticed.
README_CHECKS = [
    # occupations
    {"anchor": "Explore {n} New Zealand occupations", "facts": ["published"], "note": "intro"},
    {"anchor": "Each of the {n} occupations has a page", "facts": ["published"], "note": "What the site covers"},
    {"anchor": "Pay information is available for {n} of the {n} occupations",
     "facts": ["published_with_pay", "published"], "note": "What the site covers"},
    {"anchor": "Filter it by Tahatū's {n} fields", "facts": ["fields"], "note": "Browse"},
    {"anchor": "Each of the {n} occupation pages shows how its mapping", "facts": ["published"],
     "note": "What I built"},
    {"anchor": "Of the {n} occupations, {n} have a Tahatū pay range",
     "facts": ["published", "published_with_pay"], "note": "Data limitations, pay"},
    {"anchor": "For the {n} occupations on the site, the mapping falls", "facts": ["published"],
     "note": "Matching occupations to ANZSCO"},
    # MBIE four-digit groups
    {"anchor": "For the {n} detailed occupation groups", "facts": ["mbie_groups"], "note": "What I built"},
    {"anchor": "For the {n} four-digit occupation groups", "facts": ["mbie_groups"], "note": "Data limitations"},
    {"anchor": "along with the {n} ANZSCO unit groups used in the MBIE data", "facts": ["mbie_groups"],
     "note": "Matching, step 1"},
    {"anchor": "Across {n} groups and {n} quarters", "facts": ["mbie_groups", "mbie_group_quarters"],
     "note": "Data limitations, gaps"},
    {"anchor": "{n}% of group-quarter combinations have a published figure", "facts": ["mbie_coverage_pct"],
     "note": "Data limitations, gaps"},
    {"anchor": "{n} in the first quarter, {n} in the latest quarter, and between {n} and {n} over the full period",
     "facts": ["mbie_groups_first_q", "mbie_groups_latest_q", "mbie_groups_min_q", "mbie_groups_max_q"],
     "note": "Data limitations, gaps"},
    {"anchor": "In this project, {n} occupations belong to groups with no figure in any of the last eight quarters",
     "facts": ["published_in_groups_silent_last_window"], "note": "Data limitations, gaps"},
    {"anchor": "after at least eight consecutive quarters without one on {n} occasions; {n} of those cases involved group 7122",
     "facts": ["mbie_returns_after_window", "mbie_returns_after_window_7122"], "note": "Data limitations, gaps"},
    # ANZSCO reference files and MBIE quarterly index
    {"anchor": "Checks for {n} six-digit occupations and a title index with {n} entries",
     "facts": ["anzsco_occupations", "anzsco_index_entries"], "note": "pipeline table, stage 2"},
    {"anchor": "The MBIE quarterly index contains {n} series across {n} quarters ({n} rows)",
     "facts": ["quarterly_series", "quarterly_quarters", "quarterly_rows"], "note": "How the data is processed"},
    # MBIE index series by kind, and the ETL's own output. These counts recur in README; each
    # anchor names one place (a looser anchor would match several and stop the build).
    {"anchor": "For the {n} ANZSCO major groups", "facts": ["national_major_groups"], "note": "Data limitations, two types of annual change"},
    {"anchor": "major groups, {n} industries", "facts": ["national_industries"], "note": "Data limitations, two types of annual change"},
    {"anchor": "industries, {n} skill levels", "facts": ["national_skill_levels"], "note": "Data limitations, two types of annual change"},
    {"anchor": "{n} long-format tables", "facts": ["etl_tables"], "note": "pipeline table, stage 4"},
    # the same counts again, elsewhere: every place a number appears gets its own row, so a
    # stale copy cannot sit beside a corrected one
    {"anchor": "as the {n} ANZSCO major groups", "facts": ["national_major_groups"], "note": "Data limitations, skill levels"},
    {"anchor": "The {n} levels come from MBIE's data file", "facts": ["national_skill_levels"], "note": "Data limitations, skill levels"},
    {"anchor": "The {n} processed MBIE tables are already included", "facts": ["etl_tables"], "note": "Run locally, step 2"},
    {"anchor": "The {n} processed MBIE tables and `out/metadata.json` are committed", "facts": ["etl_tables"],
     "note": "Why some data files are committed"},
    # mapping tiers (published occupations)
    {"anchor": "| Verified by ABS title-index lookup or manual review | {n} |", "facts": ["tier_1"],
     "note": "mapping status table"},
    {"anchor": "| Model-inferred; ABS title index agrees | {n} |", "facts": ["tier_2"], "note": "mapping status table"},
    {"anchor": "| Model-inferred only | {n} |", "facts": ["tier_3"], "note": "mapping status table"},
    # review and the model's labels: the labels are the PRE-REVIEW ones (pre_fix.csv). The
    # current crosswalk has other counts, because review also changed some labels.
    {"anchor": "During review, {n} mappings were changed to a different group", "facts": ["review_changed"],
     "note": "pre_fix.csv vs crosswalk"},
    {"anchor": "appeared across all {n} mapping rows", "facts": ["records"], "note": "crosswalk rows (record layer)"},
    {"anchor": "| High | {n} | {n} | {n}% |",
     "facts": ["pre_fix_high", "review_changed_high", "review_changed_high_pct"], "note": "confidence table, pre_fix.csv"},
    {"anchor": "| Medium | {n} | {n} | {n}% |",
     "facts": ["pre_fix_medium", "review_changed_medium", "review_changed_medium_pct"], "note": "confidence table, pre_fix.csv"},
    {"anchor": "| Low | {n} | {n} | {n}% |",
     "facts": ["pre_fix_low", "review_changed_low", "review_changed_low_pct"], "note": "confidence table, pre_fix.csv"},
    # a dated record: true as of its date, so a mismatch is a warning, not a failure
    {"anchor": "Verification date: {date}.{...}byte for byte ({n} files)", "facts": ["build_files"],
     "note": "Deploy: fresh-clone check", "level": "warn",
     "message": "README records that the fresh-clone check on {date} found {readme} files; this build writes "
                "{actual}. Re-run the fresh-clone check and update the number and the date together."},
]


# ----------------------------------------------------------------- the facts ----
def _rd(root, rel):
    with open(os.path.join(root, rel), newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def _mbie(ctx):
    """Four-digit groups: which groups have a figure in which quarter (out/fact_occupation_annual_change.csv)."""
    if "_mbie" not in ctx:
        rows = _rd(ctx["root"], os.path.join("out", "fact_occupation_annual_change.csv"))
        groups = [r["anzsco_code"] for r in _rd(ctx["root"], os.path.join("out", "dim_occupation.csv"))]
        quarters = sorted({r["quarter"] for r in rows})
        have = defaultdict(set)
        for r in rows:
            if r["annual_pct_change"] != "":
                have[r["quarter"]].add(r["anzsco_code"])
        # a return: a group published, then silent for >= GAP_WINDOW quarters, then published again
        returns = []
        for g in groups:
            run, seen = 0, False
            for q in quarters:
                if g in have[q]:
                    if seen and run >= GAP_WINDOW:
                        returns.append(g)
                    seen, run = True, 0
                else:
                    run += 1
        silent = {g for g in groups if not any(g in have[q] for q in quarters[-GAP_WINDOW:])}
        ctx["_mbie"] = {"groups": groups, "quarters": quarters, "per_q": [len(have[q]) for q in quarters],
                        "returns": returns, "silent": silent}
    return ctx["_mbie"]


def _quarterly(ctx):
    if "_q" not in ctx:
        ctx["_q"] = _rd(ctx["root"], os.path.join("out", "fact_vacancy_index_quarterly.csv"))
    return ctx["_q"]


def _national(ctx, dim_type):
    """Distinct National series of one dim_type in the quarterly index."""
    return len({r["dim_value"] for r in _quarterly(ctx) if r["scope"] == "National" and r["dim_type"] == dim_type})


def _crosswalks(ctx):
    if "_cw" not in ctx:
        cur = {r["occupation_code"]: r for r in _rd(ctx["root"], CROSSWALK)}
        pre = {r["occupation_code"]: r for r in _rd(ctx["root"], PRE_FIX)}
        changed = [c for c in cur if (cur[c]["anzsco_code"], cur[c]["absent_code"])
                   != (pre[c]["anzsco_code"], pre[c]["absent_code"])]
        ctx["_cw"] = {"cur": cur, "pre": pre, "changed": changed,
                      "pre_labels": Counter(r["confidence"] for r in pre.values()),
                      "changed_labels": Counter(pre[c]["confidence"] for c in changed)}
    return ctx["_cw"]


def _label_facts():
    out = {}
    for lab in ("high", "medium", "low"):
        out[f"pre_fix_{lab}"] = (f"{PRE_FIX}: rows with confidence={lab} (the model's label before review)",
                                 lambda c, lab=lab: _crosswalks(c)["pre_labels"][lab])
        out[f"review_changed_{lab}"] = (f"{PRE_FIX} vs {CROSSWALK}: rows whose group changed, pre-review label {lab}",
                                        lambda c, lab=lab: _crosswalks(c)["changed_labels"][lab])
        out[f"review_changed_{lab}_pct"] = (f"review_changed_{lab} / pre_fix_{lab} x 100",
                                            lambda c, lab=lab: 100 * _crosswalks(c)["changed_labels"][lab]
                                            / _crosswalks(c)["pre_labels"][lab])
    return out


# key -> (where the value comes from, function of ctx). ctx has root plus what build_data
# is about to write: listing (occupations.json), meta (meta.json), files (number of files).
FACTS = {
    "records": ("meta.json counts.records: Tahatū records kept in the crosswalk", lambda c: c["meta"]["counts"]["records"]),
    "published": ("occupations.json: rows (published occupations)", lambda c: len(c["listing"])),
    "published_with_pay": ("occupations.json: rows with has_pay", lambda c: sum(1 for o in c["listing"] if o["has_pay"])),
    "fields": ("occupations.json: distinct field.code", lambda c: len({o["field"]["code"] for o in c["listing"] if o["field"]})),
    "tier_1": ("meta.json mapping_tiers.1.count", lambda c: c["meta"]["mapping_tiers"]["1"]["count"]),
    "tier_2": ("meta.json mapping_tiers.2.count", lambda c: c["meta"]["mapping_tiers"]["2"]["count"]),
    "tier_3": ("meta.json mapping_tiers.3.count", lambda c: c["meta"]["mapping_tiers"]["3"]["count"]),
    "build_files": ("build/data/: files written by this build", lambda c: c["files"]),
    "mbie_groups": ("out/dim_occupation.csv: rows (MBIE four-digit groups)", lambda c: len(_mbie(c)["groups"])),
    "mbie_group_quarters": ("out/fact_occupation_annual_change.csv: distinct quarter", lambda c: len(_mbie(c)["quarters"])),
    "mbie_coverage_pct": ("fact_occupation_annual_change.csv: group-quarters with a figure / (groups x quarters) x 100",
                          lambda c: 100 * sum(_mbie(c)["per_q"]) / (len(_mbie(c)["groups"]) * len(_mbie(c)["quarters"]))),
    "mbie_groups_first_q": ("fact_occupation_annual_change.csv: groups with a figure, first quarter", lambda c: _mbie(c)["per_q"][0]),
    "mbie_groups_latest_q": ("fact_occupation_annual_change.csv: groups with a figure, latest quarter", lambda c: _mbie(c)["per_q"][-1]),
    "mbie_groups_min_q": ("fact_occupation_annual_change.csv: fewest groups with a figure in a quarter", lambda c: min(_mbie(c)["per_q"])),
    "mbie_groups_max_q": ("fact_occupation_annual_change.csv: most groups with a figure in a quarter", lambda c: max(_mbie(c)["per_q"])),
    "mbie_returns_after_window": (f"fact_occupation_annual_change.csv: a group published again after >= {GAP_WINDOW} "
                                  "silent quarters (after its first figure)", lambda c: len(_mbie(c)["returns"])),
    "mbie_returns_after_window_7122": ("the same, group 7122 only", lambda c: _mbie(c)["returns"].count("7122")),
    "published_in_groups_silent_last_window": (
        f"occupations.json codes whose {CROSSWALK} anzsco_code has no figure in the last {GAP_WINDOW} quarters",
        lambda c: sum(1 for o in c["listing"]
                      if _crosswalks(c)["cur"][o["code"]]["anzsco_code"] in _mbie(c)["silent"])),
    "anzsco_occupations": ("anzsco_v12_occupations.csv: rows", lambda c: len(_rd(c["root"], "anzsco_v12_occupations.csv"))),
    "anzsco_index_entries": ("anzsco_v12_index.csv: rows", lambda c: len(_rd(c["root"], "anzsco_v12_index.csv"))),
    "quarterly_series": ("out/fact_vacancy_index_quarterly.csv: distinct (scope, dim_type, dim_value)",
                         lambda c: len({(r["scope"], r["dim_type"], r["dim_value"]) for r in _quarterly(c)})),
    "quarterly_quarters": ("out/fact_vacancy_index_quarterly.csv: distinct quarter", lambda c: len({r["quarter"] for r in _quarterly(c)})),
    "quarterly_rows": ("out/fact_vacancy_index_quarterly.csv: rows", lambda c: len(_quarterly(c))),
    "national_major_groups": ("out/fact_vacancy_index_quarterly.csv: distinct dim_value, scope=National, "
                              "dim_type=occupation_group", lambda c: _national(c, "occupation_group")),
    "national_industries": ("out/fact_vacancy_index_quarterly.csv: distinct dim_value, scope=National, "
                            "dim_type=industry", lambda c: _national(c, "industry")),
    "national_skill_levels": ("out/fact_vacancy_index_quarterly.csv: distinct dim_value, scope=National, "
                              "dim_type=skill_level", lambda c: _national(c, "skill_level")),
    "etl_tables": ("out/metadata.json: tables in row_counts (what etl_jobs_online.py wrote)",
                   lambda c: len(json.load(open(os.path.join(c["root"], "out", "metadata.json"), encoding="utf-8"))["row_counts"])),
    "review_changed": (f"{PRE_FIX} vs {CROSSWALK}: rows whose anzsco_code or absent_code differ",
                       lambda c: len(_crosswalks(c)["changed"])),
    **_label_facts(),
}


# ----------------------------------------------------------------- the check ----
_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
          "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen",
          "nineteen", "twenty"]
_NUM = r"(?<![\w.,])(\d[\d,]*(?:\.\d+)?|(?i:" + "|".join(_WORDS) + r"))"
_TOKENS = {"{n}": _NUM, "{date}": r"(\d{4}-\d{2}-\d{2})", "{...}": r"[^\n]*?"}


def _pattern(anchor):
    parts = re.split(r"(\{n\}|\{date\}|\{\.\.\.\})", anchor)
    out = []
    for p in parts:
        if p in _TOKENS:
            out.append(_TOKENS[p])
        else:
            out.append(r"\s+".join(re.escape(w) for w in p.split(" ")))
    return re.compile("".join(out)), [p for p in parts if p in ("{n}", "{date}")]


def _value(text):
    w = text.lower()
    if w in _WORDS:
        return Decimal(_WORDS.index(w)), 0
    t = text.replace(",", "")
    return Decimal(t), (len(t.split(".")[1]) if "." in t else 0)


def check(readme_path, ctx):
    """Returns (errors, warnings), lists of strings. Raises on a table that names an unknown fact."""
    with open(readme_path, encoding="utf-8") as f:
        text = f.read()
    errors, warnings = [], []
    for row in README_CHECKS:
        anchor = row["anchor"]
        rx, slots = _pattern(anchor)
        n_slots = slots.count("{n}")
        if n_slots != len(row["facts"]):
            raise ValueError(f"readme_facts: {anchor!r} has {n_slots} {{n}} but {len(row['facts'])} facts")
        hits = list(rx.finditer(text))
        if not hits:
            errors.append(f"anchor not found in README: '{anchor}' ({row['note']}). The sentence was probably "
                          f"reworded: check that the number is still in README, then update or remove this "
                          f"row in etl/readme_facts.py.")
            continue
        if len(hits) > 1:
            errors.append(f"anchor matches {len(hits)} places in README: '{anchor}' ({row['note']}); "
                          f"make it longer so it names one number.")
            continue
        groups = iter(hits[0].groups())
        date, facts = None, iter(row["facts"])
        for slot in slots:
            got = next(groups)
            if slot == "{date}":
                date = got
                continue
            key = next(facts)
            source, fn = FACTS[key]
            readme_v, places = _value(got)
            actual = Decimal(str(fn(ctx))).quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)
            if readme_v == actual:
                continue
            if row.get("level") == "warn":
                warnings.append(row["message"].format(date=date or "(no date)", readme=got, actual=f"{actual:,}"))
            else:
                errors.append(f"README says {got} at '{anchor}' ({row['note']}), but {key} = {actual:,} "
                              f"[{source}].")
    return errors, warnings
