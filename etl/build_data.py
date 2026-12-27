#!/usr/bin/env python3
"""CSV tables in out/ -> static JSON for the frontend, in build/data/.

Output (build/data/ is gitignored: it carries Tahatu content, see CLAUDE.md
hard constraint 3):

  meta.json                 counts (record vs published), data_as_of per table,
                            public attribution text, contract
  occupations.json          browse/search list, one entry per published occupation
  occupation/{code}.json    detail page: what / entry / pay / mapping
  demand/unit/{anzsco}.json MBIE annual % change for one ANZSCO 4-digit group
  demand/major.json         MBIE national quarterly index + yoy, 8 major groups + national total (TotalsIndex)
  demand/industry.json      MBIE national quarterly index + yoy, 10 industries (analysis section 05)
  demand/skill.json         MBIE national quarterly index + yoy, 5 skill levels (analysis section 06)

DATA CONTRACT -- the frontend must honour these; they are not decoration:

  1. demand is never rendered without mapping. It lives at
     occupation.mapping.demand on purpose. Any chart drawn from demand/*.json
     for an occupation must show mapping.tier_label next to it and make
     mapping.reason available verbatim. A demand curve shown alone hides how
     its mapping was made (tier counts: printed at build time, meta.json).
  2. mapping.demand.banner, when not null, is shown at chart-title level, above
     the chart, at the same size as a title -- never as a footnote. The chart
     title itself must name what is plotted (the major group), not the
     occupation. A major-group fallback fills one occupation's gap with the
     combined trend of a whole ANZSCO major group.
  3. confidence is not published (it carries no signal, see CLAUDE.md).
  4. Index levels are comparable only within one series over time. Never rank,
     share or colour series by level.
  5. Every page that shows data shows data_as_of for its source table, from
     meta.json -- never a hand-written date.
  6. Gaps are not drops. demand/unit series are laid on the full quarter axis
     with null for quarters MBIE did not publish. A line never crosses a null:
     no line to zero, no zero fill, no interpolation. An occupation's own line
     ends cleanly at its last non-null quarter, with an end-point marker, and
     the axis stays blank after it up to data_as_of.
  7. In mode unit_unpublished the occupation's own series is the chart; the
     major-group series may be drawn only as a visually secondary comparison
     line, labelled as the major group.
  8. Comparison fields in occupations.json (pay_mid_band_midpoint_percentile*,
     training_max_years_percentile, demand_direction) are positions among
     published Tahatū occupations, defined in meta.json comparisons. null means
     the occupation is outside that comparison -- never draw it as 0.
     demand_direction is up / flat / down only: never ranked, never "No. 1".

Failure policy: every check runs before anything is written; all problems are
collected and reported together; exit 1 leaves build/data/ untouched. The new
tree is built in a temp directory and swapped in only when complete.

Usage: python3 -I etl/build_data.py [project_root]
"""
import csv
import json
import math
import os
import re
import shutil
import sys
from collections import Counter, defaultdict
from datetime import datetime, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from verify_anzsco_occupations import load_and_verify  # noqa: E402

# Publication decision, not a data fix: the crosswalk keeps every record the
# Tahatu API returns (854). These are records we choose not to publish.
EXCLUDED = {
    "T01144": "Placeholder record titled 'Needs an occupation': its description "
              "and work activities are a copy of T01121 Environmental adviser.",
}

RECORD_COUNT = 854          # Tahatu records == crosswalk rows (CLAUDE.md)

TIERS = {
    1: "Verified: official ABS index lookup or manual review",
    2: "Model-inferred, ABS title index agrees",
    3: "Model-inferred only",
}

# An ANZSCO group that is unpublished in the latest quarter keeps its own
# series only if MBIE published it in at least this many quarters; below that
# the page falls back to the major group.
MIN_OWN_QUARTERS = 5


# Verbatim from Tahatū; do not paraphrase (CLAUDE.md: 不替来源说话).
PAY_DISCLAIMER = {
    "text": ("Tahatū provides pay information as a guide for people thinking about entering "
             "or training for a job. It is an estimate only. Our pay information should not "
             "be used by employers or contractors to set pay rates or to use in pay "
             "negotiations or visa applications. Pay decisions depend on skills, experience, "
             "qualifications and what employers can pay."),
    "source": "https://tahatu.govt.nz/our-data (Pay data)",
    "checked": "2026-12-16",
}

# Tables from the same MBIE download must end on the same period; tables from
# different downloads may not (quarterly vs monthly releases).
FAMILIES = {
    "quarterly": ["fact_vacancy_index_quarterly", "fact_occupation_annual_change"],
    "monthly": ["fact_vacancy_index_monthly", "fact_national_annual_change_monthly"],
}


# Demand direction for an occupation's own ANZSCO group in the latest quarter.
# |annual % change| below this is "flat". Our choice, not MBIE's: MBIE defines no
# such band. Direction only, never a rank: the largest changes come from groups
# with few ads (MBIE: "Comparisons using the AVI can be distorted by small
# numbers of online job advertisements.").
FLAT_BAND_PCT = 5.0

# MBIE's five skill levels (analysis section 06), spelled as the consolidated quarterly CSV's
# KEYBB column spells them, which is what the ETL keeps as dim_value. Order: as MBIE lists them.
SKILL_LEVELS = ("Highly-Skilled", "Skilled", "Semi-Skilled", "Low-Skilled", "Unskilled")


def percentile_ranks(values):
    """{code: number} -> {code: mid-rank percentile, 0-100, 1 dp}.

    100 * (n below + 0.5 * n equal) / n. Ties share one value, so an occupation
    tied with many others sits in the middle of the tie, not at its top or bottom.
    """
    n = len(values)
    ordered = sorted(values.values())
    out, i = {}, 0
    rank_of = {}
    while i < n:
        j = i
        while j < n and ordered[j] == ordered[i]:
            j += 1
        rank_of[ordered[i]] = round(100 * (i + 0.5 * (j - i)) / n, 1)
        i = j
    for c, v in values.items():
        out[c] = rank_of[v]
    return out


# Tahatū training_duration is one of two shapes; anything else stops the build
# rather than being guessed at. "No specific training" is not 0 years: Tahatū
# does not say so, so it gets no numbers and sorts as its own group.
TRAINING_RE = re.compile(r"(\d+)(?:-(\d+))? years?|(No specific training)\.?")


def parse_training(text):
    """'0-3 years' -> {text, min_years: 0, max_years: 3, no_specific_training: False}; None if unrecognised."""
    m = TRAINING_RE.fullmatch(text.strip())
    if not m:
        return None
    if m.group(3):
        return {"text": text.strip(), "min_years": None, "max_years": None, "no_specific_training": True}
    lo = int(m.group(1))
    hi = int(m.group(2)) if m.group(2) else lo
    if hi < lo:
        return None
    return {"text": text.strip(), "min_years": lo, "max_years": hi, "no_specific_training": False}


def todo_markers(obj, path="meta"):
    """Paths in obj where a key is named like 'todo' or a string value contains 'TODO'."""
    if isinstance(obj, dict):
        return [p for k, v in obj.items()
                for p in ([f"{path}.{k}"] if "todo" in str(k).lower() else [])
                + todo_markers(v, f"{path}.{k}")]
    if isinstance(obj, list):
        return [p for i, v in enumerate(obj) for p in todo_markers(v, f"{path}[{i}]")]
    return [path] if isinstance(obj, str) and "TODO" in obj else []


def rd(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def split_list(s):
    return [p.strip() for p in s.split(" | ") if p.strip()]


def num(s):
    return float(s) if s.strip() != "" else None


def text_or_none(s):
    s = s.strip()
    return s or None


def quarter_label(period_start):
    # Monthly tables only: period_start is the month itself. (In the quarterly tables
    # period_start is the LAST month of the window, e.g. 2026-09-01 = Jul-Sep 2026; those
    # tables carry their own quarter column, which is what we use for them.)
    return period_start[:7]


def main(root):
    errors = []
    out = os.path.join(root, "out")

    # ---------------- load ----------------
    occ, units, mbie = load_and_verify(root)
    anz_unit_major = {r["Unit.Group.Code"]: r["Major.Group.Code"] for r in occ}
    units_per_major = Counter(anz_unit_major.values())
    assert sum(units_per_major.values()) == len(units) == 358

    cw = rd(os.path.join(out, "crosswalk_tahatu_anzsco.csv"))
    ug_title = {r["anzsco_code"]: r["anzsco_title"] for r in rd(os.path.join(root, "anzsco_v12_unit_groups.csv"))}
    tah = rd(os.path.join(out, "dim_tahatu_occupation.csv"))
    bridge = rd(os.path.join(out, "bridge_occupation_group.csv"))
    tasks = rd(os.path.join(out, "fact_occupation_task.csv"))
    acts = rd(os.path.join(out, "fact_occupation_activity.csv"))
    dim_occ = {r["anzsco_code"]: r for r in rd(os.path.join(out, "dim_occupation.csv"))}
    q_index = rd(os.path.join(out, "fact_vacancy_index_quarterly.csv"))
    occ_change = rd(os.path.join(out, "fact_occupation_annual_change.csv"))
    m_index = rd(os.path.join(out, "fact_vacancy_index_monthly.csv"))
    m_nat = rd(os.path.join(out, "fact_national_annual_change_monthly.csv"))
    # The site shows the public attribution only. ATTRIBUTION.txt is the internal
    # record (wording checks, adaptations, TODOs): read here only to warn about
    # its TODOs, never published. Both files are written by write_attribution()
    # in ingest_tahatu.py; the split is made there, not parsed here.
    with open(os.path.join(out, "attribution_public.txt"), encoding="utf-8") as f:
        attribution = f.read()
    with open(os.path.join(out, "ATTRIBUTION.txt"), encoding="utf-8") as f:
        attribution_internal = f.read()
    if "TODO" in attribution:
        errors.append("attribution_public.txt contains a TODO: internal notes belong in "
                      "ATTRIBUTION.txt. Fix write_attribution() in ingest_tahatu.py and re-run it.")
    # Same text as sections (headings for the site). Also written by write_attribution();
    # it must rebuild attribution_public.txt exactly, so no wording can drift.
    attribution_sections = None
    try:
        with open(os.path.join(out, "attribution_public.json"), encoding="utf-8") as f:
            attribution_sections = json.load(f)
        from ingest_tahatu import check_fixed_split, public_text_of
        if public_text_of(attribution_sections) != attribution:
            errors.append("attribution_public.json does not rebuild attribution_public.txt: "
                          "re-run write_attribution() in ingest_tahatu.py.")
        try:
            check_fixed_split(attribution_sections)
        except (AssertionError, KeyError) as e:
            errors.append(f"attribution_public.json: TEC fixed paragraph not split as expected ({e!r}): "
                          "re-run write_attribution() in ingest_tahatu.py.")
    except FileNotFoundError:
        errors.append("out/attribution_public.json missing: re-run write_attribution() in ingest_tahatu.py.")

    # ---------------- record layer: crosswalk (854) ----------------
    codes = [r["occupation_code"] for r in cw]
    if len(cw) != RECORD_COUNT:
        errors.append(f"crosswalk has {len(cw)} rows, expected {RECORD_COUNT}")
    dup = [c for c, n in Counter(codes).items() if n > 1]
    if dup:
        errors.append(f"crosswalk duplicate occupation_code: {dup}")
    tah_codes = {r["occupation_code"] for r in tah}
    if set(codes) != tah_codes:
        errors.append(f"crosswalk vs Tahatu codes differ: only in crosswalk "
                      f"{sorted(set(codes) - tah_codes)[:10]}, only in Tahatu "
                      f"{sorted(tah_codes - set(codes))[:10]}")

    bad_agree = [r["occupation_code"] for r in cw if r.get("index_agrees") not in ("true", "false")]
    if bad_agree:
        errors.append(
            f"index_agrees is not exactly 'true'/'false' in {len(bad_agree)} rows "
            f"(first: {bad_agree[:10]}). crosswalk_llm.py merge blanks this column; "
            f"re-run: python3 -I etl/build_crosswalk_index_match.py")

    if set(ug_title) != set(units):
        errors.append(f"anzsco_v12_unit_groups.csv has {len(ug_title)} codes, not the {len(units)} "
                      "unit groups of the 1,032-occupation table")

    # index_status / index_group (build_crosswalk_index_match.py writes them with index_agrees).
    # The page says one line per status; these keep each line true:
    #   same   <=> index_agrees true, and index_group is the row's own group
    #   other  -> index_group is a different group, and the row was kept by hand
    #             (the page says "reviewed by hand and kept ...")
    #   no_title_match -> no index_group
    bad_status = [r["occupation_code"] for r in cw if r.get("index_status") not in ("same", "other", "no_title_match")]
    if bad_status:
        errors.append(
            f"index_status is not same / other / no_title_match in {len(bad_status)} rows "
            f"(first: {bad_status[:10]}). crosswalk_llm.py merge blanks this column; "
            f"re-run: python3 -I etl/build_crosswalk_index_match.py")
    for r in cw:
        oc, st, ig = r["occupation_code"], r.get("index_status"), r.get("index_group", "")
        own = r["anzsco_code"] or r["absent_code"]
        if oc in bad_status:
            continue
        if (st == "same") != (r["index_agrees"] == "true"):
            errors.append(f"{oc}: index_status {st} but index_agrees {r['index_agrees']}")
        if st == "same" and ig != own:
            errors.append(f"{oc}: index_status same but index_group {ig!r} is not the row's group {own!r}")
        if st == "other":
            if ig not in ug_title or ig == own:
                errors.append(f"{oc}: index_status other needs an index_group that is a unit group other "
                              f"than the row's own {own!r}, got {ig!r}")
            if not (r["method"] == "manual" and r["reviewed"] == "true"):
                errors.append(f"{oc}: index_status other, but method={r['method']} reviewed={r['reviewed']}: the "
                              "page would say 'reviewed by hand and kept' for a row nobody kept by hand")
        if st == "no_title_match" and ig:
            errors.append(f"{oc}: index_status no_title_match but index_group {ig!r}")

    for r in cw:
        oc, code, absent = r["occupation_code"], r["anzsco_code"], r["absent_code"]
        if r["method"] not in ("deterministic", "manual", "llm"):
            errors.append(f"{oc}: unknown method {r['method']!r}")
        if r["reviewed"] not in ("true", "false"):
            errors.append(f"{oc}: reviewed is {r['reviewed']!r}")
        if r["method"] == "manual" and r["reviewed"] != "true":
            errors.append(f"{oc}: method=manual but reviewed != true (next merge would overwrite it)")
        if code and absent:
            errors.append(f"{oc}: both anzsco_code and absent_code set")
        if code and code not in dim_occ:
            errors.append(f"{oc}: anzsco_code {code} not in dim_occupation")
        if code and code in dim_occ and r["anzsco_title"] != dim_occ[code]["anzsco_title"]:
            errors.append(f"{oc}: anzsco_title differs from dim_occupation for {code}")
        if absent and absent not in units:
            errors.append(f"{oc}: absent_code {absent} is not an ANZSCO unit group")
        if absent and absent in dim_occ:
            errors.append(f"{oc}: absent_code {absent} is in the MBIE menu; it belongs in anzsco_code")
        grp = code or absent
        if grp and r["major_group"] != grp[0]:
            errors.append(f"{oc}: major_group {r['major_group']!r} != first digit of {grp}")
        if not r["reason"].strip():
            errors.append(f"{oc}: empty reason")

    stale = sorted(set(EXCLUDED) - set(codes))
    if stale:
        errors.append(f"EXCLUDED codes not in crosswalk (stale exclusion): {stale}")

    # ---------------- publication layer (853) ----------------
    tah_by = {r["occupation_code"]: r for r in tah}
    published = [c for c in codes if c not in EXCLUDED]

    # A copied record is the signature of a placeholder: no two published
    # occupations may share a non-empty description. (Empty descriptions are
    # stub records, a separate and legitimate state.)
    seen = defaultdict(list)
    for c in published:
        d = tah_by.get(c, {}).get("description_en", "").strip()
        if d:
            seen[d].append(c)
    for d, cs in seen.items():
        if len(cs) > 1:
            errors.append(f"identical description_en in published records {cs}: {d[:70]!r}")

    for c in published:
        t = tah_by.get(c)
        if t is None:
            continue
        pay = [t[k] for k in ("pay_lower", "pay_mid_lower", "pay_mid_upper", "pay_upper")]
        if t["has_pay"] == "1":
            if not all(p.strip().isdigit() for p in pay):
                errors.append(f"{c}: has_pay=1 but pay fields {pay}")
            elif not int(pay[0]) <= int(pay[1]) <= int(pay[2]) <= int(pay[3]):
                errors.append(f"{c}: pay points out of order {pay}")
        elif t["has_pay"] != "0" or any(p.strip() for p in pay):
            errors.append(f"{c}: has_pay={t['has_pay']!r} with pay fields {pay}")
        if parse_training(t["training_duration"]) is None:
            errors.append(f"{c}: training_duration {t['training_duration']!r} is not '<a>[-<b>] year(s)' "
                          f"or 'No specific training'; extend parse_training, do not guess")

    acts_by = defaultdict(list)
    for a in sorted(acts, key=lambda a: (a["occupation_code"], int(a["seq"]))):
        acts_by[a["occupation_code"]].append(a["activity"])
    for c in published:
        t = tah_by.get(c)
        if t and split_list(t["detailed_work_activities_en"]) != acts_by.get(c, []):
            errors.append(f"{c}: fact_occupation_activity disagrees with dim_tahatu_occupation")

    # bridge_occupation_group.csv is one row per occupation x minor x MAJOR group:
    # a minor group filed under two majors has two rows. Anything shown per minor
    # group (tasks) must collapse those rows first. They may be collapsed only if
    # they agree on everything that is per minor group; otherwise stop, never pick.
    bridge_by = defaultdict(list)       # occupation -> bridge rows
    for b in bridge:
        bridge_by[b["occupation_code"]].append(b)
    minors_by = defaultdict(dict)       # occupation -> minor_code -> per-minor fields
    for b in bridge:
        per_minor = {"minor_code": b["minor_code"], "minor_name": b["minor_name_en"],
                     "relation": b["minor_relation"]}
        seen = minors_by[b["occupation_code"]].setdefault(b["minor_code"], per_minor)
        if seen != per_minor:
            errors.append(f"{b['occupation_code']}: minor group {b['minor_code']} has conflicting "
                          f"bridge rows {seen} vs {per_minor}; not collapsing")

    # Tahatū field (navigation only, never joined to ANZSCO). An occupation's field
    # is the Primary major group of its Primary minor group: exactly one for every
    # occupation with bridge rows, none for the rest, so browse counts never double
    # up. Primary majors reached through Secondary minor groups are "related
    # fields", shown apart on the detail page and never used to filter or count.
    field_of, related_of = {}, {}
    for c in published:
        rows = bridge_by.get(c, [])
        if not rows:
            continue
        main = {(b["major_code"], b["major_name_en"]) for b in rows
                if b["minor_relation"] == "Primary" and b["major_relation"] == "Primary"}
        if len(main) != 1:
            errors.append(f"{c}: expected exactly 1 field (Primary major of Primary minor), got {sorted(main)}")
            continue
        (code, name), = main
        field_of[c] = {"code": code, "name": name}
        related_of[c] = [{"code": k, "name": v} for k, v in sorted(
            {(b["major_code"], b["major_name_en"]) for b in rows
             if b["minor_relation"] == "Secondary" and b["major_relation"] == "Primary"
             and b["major_code"] != code})]

    # ---------------- MBIE: data_as_of per table, family assertions ----------------
    ends = {
        "fact_vacancy_index_quarterly": max(r["period_start"] for r in q_index),
        "fact_occupation_annual_change": max(r["period_start"] for r in occ_change),
        "fact_vacancy_index_monthly": max(r["period_start"] for r in m_index),
        "fact_national_annual_change_monthly": max(r["period_start"] for r in m_nat),
    }
    for fam, tables in FAMILIES.items():
        vals = {t: ends[t] for t in tables}
        if len(set(vals.values())) != 1:
            errors.append(f"{fam} family tables end on different periods: {vals}")
    q_end = ends["fact_vacancy_index_quarterly"]
    q_end_label = next(r["quarter"] for r in q_index if r["period_start"] == q_end)

    major_rows = [r for r in q_index if r["scope"] == "National" and r["dim_type"] == "occupation_group"]
    mbie_major_names = {r["major_group_code"]: r["major_group_name"] for r in dim_occ.values()}
    if set(mbie_major_names.values()) != {r["dim_value"] for r in major_rows}:
        errors.append(f"major group names differ: dim_occupation {sorted(mbie_major_names.values())} "
                      f"vs quarterly index {sorted({r['dim_value'] for r in major_rows})}")
    if len(mbie_major_names) != 8:
        errors.append(f"dim_occupation has {len(mbie_major_names)} major groups, expected 8")

    # National total: the detail page's reference line (annual change calculated by us).
    total_rows = sorted((r for r in q_index if r["scope"] == "National" and r["dim_type"] == "composite"
                         and r["dim_value"] == "TotalsIndex"), key=lambda r: r["period_start"])
    major_axis = sorted({r["quarter"] for r in major_rows})
    if [r["quarter"] for r in total_rows] != major_axis:
        errors.append(f"National TotalsIndex quarters ({len(total_rows)}) differ from the major-group axis "
                      f"({len(major_axis)})")
    elif num(total_rows[0]["index_value"]) != 100.0 or total_rows[0]["quarter"] != "2010Q4":
        errors.append("National TotalsIndex does not start at 100 in 2010Q4")
    else:
        # Analysis 03-04's lead quotes the national total's latest annual change (MBIE's own
        # all-jobs series, not a sum of the groups) and counts the groups above / below / equal
        # to it (headline.ts nationalComparison). Same quarter for all, and every one has a figure.
        nat_last = total_rows[-1]
        major_last = {}
        for r in major_rows:
            if r["quarter"] == nat_last["quarter"]:
                major_last[r["dim_value"]] = num(r["yoy_pct"])
        ends_on = {g: max(r["quarter"] for r in major_rows if r["dim_value"] == g) for g in major_last}
        if nat_last["quarter"] != q_end_label or any(q != nat_last["quarter"] for q in ends_on.values()) \
                or len(major_last) != 8:
            errors.append(f"National TotalsIndex ends {nat_last['quarter']}, major groups end {ends_on}, "
                          f"index data to {q_end_label}: 03-04 compares them in one quarter")
        nat_yoy = num(nat_last["yoy_pct"])
        no_yoy = [g for g, v in major_last.items() if v is None]
        if nat_yoy is None or no_yoy:
            errors.append(f"latest-quarter yoy_pct missing for national total ({nat_yoy is None}) or groups "
                          f"{no_yoy}: 03-04 counts every group against the national total")
        else:
            above = sum(1 for v in major_last.values() if v > nat_yoy)
            below = sum(1 for v in major_last.values() if v < nat_yoy)
            tied = sum(1 for v in major_last.values() if v == nat_yoy)
            if above + below + tied != 8:
                errors.append(f"groups above / below / equal to the national total: {above} + {below} + "
                              f"{tied} != 8")

    # Industry: MBIE's ten national industry series, drawn as bars in analysis section 05 with the
    # same rules as 03 (yoy_pct calculated by our ETL from index_value). Regional industry series
    # are not used.
    industry_rows = [r for r in q_index if r["scope"] == "National" and r["dim_type"] == "industry"]
    industry_series = defaultdict(list)
    for r in sorted(industry_rows, key=lambda r: r["period_start"]):
        industry_series[r["dim_value"]].append({
            "period_start": r["period_start"], "quarter": r["quarter"],
            "index_value": num(r["index_value"]), "yoy_pct": num(r["yoy_pct"])})
    if len(industry_series) != 10:
        errors.append(f"{len(industry_series)} national industry series, expected 10")
    for name, s in industry_series.items():
        if [p["quarter"] for p in s] != major_axis:
            errors.append(f"industry {name!r} is not on the major-group quarter axis")
        elif s[0]["quarter"] != "2010Q4" or s[0]["index_value"] != 100.0:
            errors.append(f"industry {name!r} does not start at 100 in 2010Q4")
    # 05's cumulative column and sentence read every industry's latest index level.
    no_level = [n for n, s in industry_series.items() if s and s[-1]["index_value"] is None]
    if no_level:
        errors.append(f"industries {no_level} have no index value for the latest quarter; "
                      "section 05 shows each one's change since Dec 2010")
    industry_with_yoy = sum(1 for s in industry_series.values() if s and s[-1]["yoy_pct"] is not None)
    if industry_with_yoy < 2:
        errors.append(f"only {industry_with_yoy} industry series have yoy_pct for the latest quarter; "
                      "section 05 quotes a highest and a lowest")

    # Skill level: MBIE's five national skill-level series, analysis section 06 (bars + small
    # charts, as 03-04). Names are the consolidated CSV's KEYBB spelling, which the ETL keeps
    # as dim_value (the skills xlsx spells three of them differently). National only: the
    # regional skill-level series are not used. Whether these five split the same ads as the
    # eight ANZSCO major groups is not established (CLAUDE.md), so nothing compares the two.
    skill_rows = [r for r in q_index if r["scope"] == "National" and r["dim_type"] == "skill_level"]
    skill_series = defaultdict(list)
    for r in sorted(skill_rows, key=lambda r: r["period_start"]):
        skill_series[r["dim_value"]].append({
            "period_start": r["period_start"], "quarter": r["quarter"],
            "index_value": num(r["index_value"]), "yoy_pct": num(r["yoy_pct"])})
    if set(skill_series) != set(SKILL_LEVELS):
        errors.append(f"national skill levels {sorted(skill_series)}, expected {sorted(SKILL_LEVELS)} "
                      "(KEYBB spelling)")
    # Every quarter from 2010Q4 to the index's last quarter, none missing (64 for 2026Q3),
    # counted from the calendar rather than written in, so a new quarter does not need an edit.
    y, q = int(q_end_label[:4]), int(q_end_label[-1])
    all_quarters = [f"{yy}Q{qq}" for yy in range(2010, y + 1) for qq in range(1, 5)
                    if (yy, qq) >= (2010, 4) and (yy, qq) <= (y, q)]
    for name, s in skill_series.items():
        qs = [p["quarter"] for p in s]
        if qs != all_quarters:
            errors.append(f"skill level {name!r} has {len(qs)} quarters {qs[:1]}..{qs[-1:]}, expected "
                          f"{len(all_quarters)} from 2010Q4 to {q_end_label} with none missing")
        elif s[0]["index_value"] != 100.0:
            errors.append(f"skill level {name!r} starts at {s[0]['index_value']} in 2010Q4, not 100.0")
        # 06's lead and bars quote every level's latest change and change since Dec 2010.
        elif s[-1]["yoy_pct"] is None or s[-1]["index_value"] is None:
            errors.append(f"skill level {name!r} has no index value or yoy_pct for {q_end_label}; "
                          "section 06 quotes both for every level")
    if len({s[-1]["quarter"] for s in skill_series.values() if s}) > 1:
        errors.append(f"skill levels end on different quarters: "
                      f"{ {n: s[-1]['quarter'] for n, s in skill_series.items()} }")

    if errors:
        print(f"build_data: {len(errors)} problem(s); nothing written.", file=sys.stderr)
        for e in errors:
            print("  - " + e, file=sys.stderr)
        sys.exit(1)

    # ---------------- build: demand ----------------
    name_to_major = {v: k for k, v in mbie_major_names.items()}
    major_series = defaultdict(list)
    for r in sorted(major_rows, key=lambda r: r["period_start"]):
        major_series[name_to_major[r["dim_value"]]].append({
            "period_start": r["period_start"], "quarter": r["quarter"],
            "index_value": num(r["index_value"]), "yoy_pct": num(r["yoy_pct"])})
    demand_major = {
        "_source": "fact_vacancy_index_quarterly.csv: scope=National, dim_type=occupation_group; "
                   "index_value, yoy_pct",
        "_note": "Every series is set to 100 at the Dec-2010 quarter (asserted in etl_jobs_online.py). "
                 "Levels of different series compare only as change since Dec 2010, never as size "
                 "or number of ads; yoy_pct compares growth rates.",
        "data_as_of": q_end,
        "groups": {code: {"name": mbie_major_names[code],
                          "anzsco_unit_groups": units_per_major[code],
                          "series": major_series[code]}
                   for code in sorted(mbie_major_names)},
        "national_total": {
            "_source": "fact_vacancy_index_quarterly.csv: scope=National, dim_type=composite, "
                       "dim_value=TotalsIndex; yoy_pct calculated by our ETL from index_value",
            "series": [{"period_start": r["period_start"], "quarter": r["quarter"],
                        "index_value": num(r["index_value"]), "yoy_pct": num(r["yoy_pct"])}
                       for r in total_rows],
        },
    }
    demand_industry = {
        "_source": "fact_vacancy_index_quarterly.csv: scope=National, dim_type=industry; "
                   "index_value, yoy_pct calculated by our ETL from index_value",
        "_note": "Every series is set to 100 at the Dec-2010 quarter. Levels of different series "
                 "compare only as change since Dec 2010, never as size or number of ads; yoy_pct "
                 "compares growth rates.",
        "data_as_of": q_end,
        "industries": [{"name": n, "series": industry_series[n]} for n in sorted(industry_series)],
    }
    demand_skill = {
        "_source": "fact_vacancy_index_quarterly.csv: scope=National, dim_type=skill_level; "
                   "index_value, yoy_pct calculated by our ETL from index_value",
        "_note": "Every series is set to 100 at the Dec-2010 quarter. Levels of different series "
                 "compare only as change since Dec 2010, never as size or number of ads; yoy_pct "
                 "compares growth rates. Names as in MBIE's consolidated CSV (KEYBB). Not compared "
                 "with the ANZSCO major groups: whether the two split the same ads is not established.",
        "data_as_of": q_end,
        "levels": [{"name": n, "series": skill_series[n]} for n in SKILL_LEVELS],
    }

    # Full quarter axis; unpublished quarters are null, never zero (contract 6).
    axis = sorted({(r["period_start"], r["quarter"]) for r in occ_change})
    assert axis[-1][0] == q_end
    pos = {p: i for i, (p, _) in enumerate(axis)}
    values = defaultdict(dict)
    for r in occ_change:
        values[r["anzsco_code"]][r["period_start"]] = num(r["annual_pct_change"])
    demand_unit = {}
    for code, d in dim_occ.items():
        v = values.get(code, {})
        last = max(v) if v else None
        if len(v) != int(d["quarters_present"]):
            sys.exit(f"build_data: {code} has {len(v)} quarters in fact table but "
                     f"quarters_present={d['quarters_present']} in dim_occupation")
        demand_unit[code] = {
            "_source": "fact_occupation_annual_change.csv: annual_pct_change; "
                       "dim_occupation.csv: coverage_pct, quarters_present",
            "_note": "null = MBIE did not publish this group that quarter. Never draw "
                     "through null, fill with zero or interpolate.",
            "anzsco_code": code, "anzsco_title": d["anzsco_title"],
            "major_group": d["major_group_code"],
            "coverage_pct": float(d["coverage_pct"]),
            "quarters_present": len(v),
            "quarters_total": len(axis),
            "last_period": last,
            "last_quarter": axis[pos[last]][1] if last else None,
            "quarters_since_last": len(axis) - 1 - pos[last] if last else None,
            "present_in_latest": last == q_end,
            "data_as_of": q_end,
            "series": [{"period_start": p, "quarter": q, "annual_pct_change": v.get(p)}
                       for p, q in axis],
        }

    # ---------------- build: occupations ----------------
    cw_by = {r["occupation_code"]: r for r in cw}
    tasks_by = defaultdict(lambda: defaultdict(list))
    for t in tasks:
        tasks_by[t["occupation_code"]][t["minor_code"]].append(t["task"])

    def tier_of(r):
        if r["method"] in ("deterministic", "manual"):
            return 1
        return 2 if r["index_agrees"] == "true" else 3

    def major_ref(code):
        return {"code": code, "name": mbie_major_names[code],
                "anzsco_unit_groups": units_per_major[code], "file": "demand/major.json"}

    def demand_of(r, title):
        code, absent = r["anzsco_code"], r["absent_code"]
        src = "crosswalk_tahatu_anzsco.csv: anzsco_code, absent_code"
        if code:
            maj = code[0]
            m = major_ref(maj)
            unit = {"anzsco_code": code, "file": f"demand/unit/{code}.json"}
            du = demand_unit[code]
            if du["present_in_latest"]:
                return {"mode": "unit", "unit": unit, "major": m, "banner": None, "_source": src}
            if du["quarters_present"] >= MIN_OWN_QUARTERS:
                n = du["quarters_since_last"]
                first_gap = axis[pos[du["last_period"]] + 1][1]
                # Observation only: MBIE does not say why a group has no figure.
                banner = (f"MBIE published no figure for this group for {q_end_label}." if n == 1
                          else f"MBIE published no figure for this group from {first_gap} "
                               f"to {q_end_label} ({n} quarters).")
                return {"mode": "unit_unpublished", "unit": unit, "major": m, "_source": src,
                        "banner": banner}
            return {"mode": "unit_sparse", "unit": None, "major": m, "_source": src,
                    "banner": (f"Not data for {title}. MBIE has published ANZSCO {code} "
                               f"{dim_occ[code]['anzsco_title']} in only {du['quarters_present']} "
                               f"of {du['quarters_total']} quarters, most recently "
                               f"{du['last_quarter']}, so this chart shows the whole "
                               f"'{m['name']}' major group ({m['anzsco_unit_groups']} ANZSCO "
                               f"unit groups combined).")}
        if absent:
            m = major_ref(absent[0])
            return {"mode": "major_fallback", "unit": None, "major": m, "_source": src,
                    "banner": (f"Not data for {title}. Its ANZSCO unit group ({absent}) is not "
                               f"published by MBIE, so this chart shows the whole '{m['name']}' "
                               f"major group ({m['anzsco_unit_groups']} ANZSCO unit groups combined).")}
        return {"mode": "none", "unit": None, "major": None, "_source": src,
                "banner": f"No MBIE demand data can be matched to {title}."}

    def demand_series_of(d):
        if d["mode"] in ("unit", "unit_unpublished"):
            return f"unit:{d['unit']['anzsco_code']}"
        if d["mode"] in ("unit_sparse", "major_fallback"):
            return f"major:{d['major']['code']}"
        return None

    details, listing = {}, []
    for c in published:
        t, r = tah_by[c], cw_by[c]
        title = t["title_en"]
        tier = tier_of(r)
        has_pay = t["has_pay"] == "1"
        details[c] = {
            "code": c, "title_en": title, "title_mi": text_or_none(t["title_mi"]),
            "alt_titles": split_list(t["alt_titles_en"]),
            "what": {
                "_source": "dim_tahatu_occupation.csv; fact_occupation_activity.csv; fact_occupation_task.csv",
                "description": text_or_none(t["description_en"]),
                "activities": acts_by.get(c, []),
                "life_on_the_job": split_list(t["life_on_the_job_en"]),
                # one block per minor group (minors_by), not per bridge row
                "tasks": [{**m, "tasks": tasks_by[c].get(m["minor_code"], [])}
                          for m in sorted(minors_by.get(c, {}).values(),
                                          key=lambda m: (m["relation"] != "Primary", m["minor_code"]))],
            },
            "entry": {
                "_source": "dim_tahatu_occupation.csv: entry_*, training_duration, registration_*",
                "summary": text_or_none(t["entry_summary_en"]),
                "in_school": text_or_none(t["entry_in_school_en"]),
                "you_need": split_list(t["entry_you_need_en"]),
                "you_may_need": split_list(t["entry_you_may_need_en"]),
                "training_duration": text_or_none(t["training_duration"]),
                "registration": ({"authority": t["registration_authority"],
                                  "url": text_or_none(t["registration_url"])}
                                 if t["registration_authority"].strip() else None),
            },
            "pay": ({"_source": "dim_tahatu_occupation.csv: pay_lower, pay_mid_lower, pay_mid_upper, pay_upper",
                     "unit": "NZD per year", "unit_source": "Tahatū API spec (annual pay)",
                     "lower": int(t["pay_lower"]), "mid_lower": int(t["pay_mid_lower"]),
                     "mid_upper": int(t["pay_mid_upper"]), "upper": int(t["pay_upper"]),
                     "disclaimer": PAY_DISCLAIMER} if has_pay else None),
            "mapping": {
                "_source": "crosswalk_tahatu_anzsco.csv",
                "tier": tier, "tier_label": TIERS[tier],
                "method": r["method"], "index_agrees": r["index_agrees"] == "true",
                "index_status": r["index_status"],
                "index_group": ({"code": r["index_group"], "title": ug_title[r["index_group"]]}
                                if r["index_status"] == "other" else None),
                "reviewed": r["reviewed"] == "true",
                "reason": r["reason"],
                "anzsco_code": r["anzsco_code"] or None,
                "anzsco_title": r["anzsco_title"] or None,
                "absent_code": r["absent_code"] or None,
                "demand": demand_of(r, title),
            },
            "last_updated": t["last_updated"],
        }
        listing.append({
            "code": c, "title_en": title, "title_mi": text_or_none(t["title_mi"]),
            "alt_titles": split_list(t["alt_titles_en"]),
            # Tahatū navigation only; never joined to ANZSCO. field: browse/filter/count.
            "field": field_of.get(c),
            "related_fields": related_of.get(c, []),   # detail page only, labelled as related
            "has_description": bool(t["description_en"].strip()),
            "has_pay": has_pay,
            "pay": ({k: details[c]["pay"][k] for k in ("lower", "mid_lower", "mid_upper", "upper")}
                    if has_pay else None),
            "training": parse_training(t["training_duration"]),
            # This occupation's own ANZSCO group in the latest quarter; null when MBIE
            # published no figure for it or there is no own group. Never the major group.
            "latest_annual_pct_change": (demand_unit[r["anzsco_code"]]["series"][-1]["annual_pct_change"]
                                         if r["anzsco_code"] else None),
            "mapping_tier": tier,
            "demand_mode": details[c]["mapping"]["demand"]["mode"],
            # Which series the job-ad chart plots, for the comparison page: equal keys mean one
            # series, drawn once (asserted below). unit:<code> own group; major:<digit> whole major group.
            "demand_series": demand_series_of(details[c]["mapping"]["demand"]),
        })

    # ---------------- comparisons (positions among published occupations) ----------------
    # null, never 0, for an occupation outside a comparison's population.
    pay_mid = {o["code"]: (o["pay"]["mid_lower"] + o["pay"]["mid_upper"]) / 2 for o in listing if o["pay"]}
    pay_pct = percentile_ranks(pay_mid)
    by_field = defaultdict(dict)
    for c, v in pay_mid.items():
        f = field_of.get(c)
        if f:
            by_field[f["code"]][c] = v
    pay_pct_field = {c: p for vals in by_field.values() for c, p in percentile_ranks(vals).items()}
    field_size = Counter(o["field"]["code"] for o in listing if o["field"])
    # Upper end, not lower: 493 of 738 lower ends are 0 years (one tied lump); the
    # upper end spreads over 1-5 years. Browse still sorts by the lower end.
    train_max = {o["code"]: o["training"]["max_years"] for o in listing
                 if o["training"]["max_years"] is not None}
    train_pct = percentile_ranks(train_max)
    for o in listing:
        c, f, y = o["code"], o["field"], o["latest_annual_pct_change"]
        o["pay_mid_band_midpoint"] = pay_mid.get(c)
        o["pay_mid_band_midpoint_percentile"] = pay_pct.get(c)
        o["pay_mid_band_midpoint_percentile_in_field"] = pay_pct_field.get(c)
        o["field_occupations"] = field_size[f["code"]] if f else None
        o["field_occupations_with_pay"] = len(by_field[f["code"]]) if f else None
        o["training_max_years_percentile"] = train_pct.get(c)
        o["demand_direction"] = (None if y is None else
                                 "flat" if abs(y) < FLAT_BAND_PCT else "up" if y > 0 else "down")
    comparisons = {
        "_source": "occupations.json, computed in build_data.py from dim_tahatu_occupation.csv "
                   "(pay, training_duration) and fact_occupation_annual_change.csv",
        "percentile_method": "mid-rank: 100 * (occupations below + 0.5 * occupations equal) / "
                             "occupations compared; ties share one value",
        "pay_mid_band_midpoint": {
            "definition": "(pay mid_lower + pay mid_upper) / 2, Tahatū, NZD a year",
            "compared": len(pay_pct),
            "excluded": "published occupations with no Tahatū pay: null",
        },
        "pay_mid_band_midpoint_percentile_in_field": {
            "definition": "same, among occupations with pay in the same Tahatū field "
                          "(field_occupations_with_pay); null with no field or no pay",
            "compared": len(pay_pct_field),
        },
        "training_max_years_percentile": {
            "definition": "upper end of Tahatū training_duration in years (how long training "
                          "may take); higher = longer",
            "compared": len(train_pct),
            "excluded": "'No specific training' (training.no_specific_training = true): null, not 0 years",
        },
        "demand_direction": {
            "definition": f"own ANZSCO group's annual % change in the latest quarter: up if >= "
                          f"+{FLAT_BAND_PCT}, down if <= -{FLAT_BAND_PCT}, otherwise flat",
            "flat_band_pct": FLAT_BAND_PCT,
            "flat_band_note": "Our choice: MBIE defines no flat band.",
            "compared": sum(1 for o in listing if o["demand_direction"]),
            "excluded": "no own figure in the latest quarter (demand_mode other than unit): null",
            "not_a_rank": "Direction only. Never rank or order by annual change: the largest "
                          "changes come from groups with few ads.",
        },
    }

    # ---------------- headline figures for the home page ----------------
    # The pay and training figures the home page's pay story quotes (and the analysis page's
    # 01 / 02) are computed here. Both pages recompute each one from occupations.json with the
    # frontend's own code (PayByField.fiveNumbers / PayByTraining.payByTraining, through
    # headline.ts verifyHeadline) and, if they differ, say so on the page and log both values
    # (never thrown), so the two implementations check each other. The same verifyHeadline runs
    # on the written files before the swap below (web/scripts/check-headline.mjs): a mismatch
    # stops the build.
    def nearest_rank(sorted_vals, q):
        """ceil(q * n)-th smallest (1-based), q = 0 gives the smallest; same as nearestRank() in PayByField.tsx."""
        k = max(1, math.ceil(q * len(sorted_vals)))
        return sorted_vals[k - 1]

    def straddles(sorted_vals, v, q):
        below = sum(1 for x in sorted_vals if x < v)
        equal = sum(1 for x in sorted_vals if x == v)
        n = len(sorted_vals)
        return below / n < q <= (below + equal) / n

    def avg_ranks(xs):
        idx = sorted(range(len(xs)), key=lambda i: xs[i])
        r = [0.0] * len(xs)
        i = 0
        while i < len(idx):
            j = i
            while j + 1 < len(idx) and xs[idx[j + 1]] == xs[idx[i]]:
                j += 1
            for k in range(i, j + 1):
                r[idx[k]] = (i + j) / 2 + 1
            i = j + 1
        return r

    def pearson(a, b):
        ma, mb = sum(a) / len(a), sum(b) / len(b)
        num = sum((x - ma) * (y - mb) for x, y in zip(a, b))
        da = sum((x - ma) ** 2 for x in a)
        db = sum((y - mb) ** 2 for y in b)
        return num / math.sqrt(da * db)

    pay_sorted = sorted(pay_mid.values())
    pay_q = {q: nearest_rank(pay_sorted, q) for q in (0.05, 0.5, 0.95)}
    for q, v in pay_q.items():
        if not straddles(pay_sorted, v, q):
            sys.exit(f"build_data: headline pay: nearest-rank value {v} does not reproduce quantile {q}; nothing written.")
    drawn = sorted(c for c in pay_mid if c in train_max)  # with pay and a training time in years
    rho = pearson(avg_ranks([train_max[c] for c in drawn]), avg_ranks([pay_mid[c] for c in drawn]))
    headline = {
        "_source": "occupations.json (pay_mid_band_midpoint, training.max_years), computed in "
                   "build_data.py; the home and analysis pages recompute each figure and say on "
                   "the page if they differ",
        "pay": {
            "n": len(pay_sorted),
            "median": pay_q[0.5],
            "p05": pay_q[0.05],
            "p95": pay_q[0.95],
            "in_p05_p95": sum(1 for v in pay_sorted if pay_q[0.05] <= v <= pay_q[0.95]),
            "method": "nearest-rank over pay_mid_band_midpoint of published occupations with pay",
        },
        "pay_training_rho": {
            "n": len(drawn),
            "rho": rho,
            "method": "Spearman (tied values share their average rank) between training.max_years "
                      "and pay_mid_band_midpoint, occupations with both",
        },
    }

    # ---------------- invariants the home page relies on ----------------
    # Checked here, at build time, so bad data stops the build (exit 1, nothing written)
    # instead of reaching the site; the frontend only skips what it cannot draw.
    # (CLAUDE.md: invariants are asserted at build time, never thrown at render time.)
    # Pay story step 1 says nine in ten careers are between p05 and p95, with the median
    # among them, on 01's axis, $0 to AXIS_MAX (so the whole middle 90% is inside the drawn
    # axis and only the tail is cut). The axis is read from PayByField.tsx so the two cannot
    # drift apart.
    pbf = os.path.join(root, "web", "src", "components", "PayByField.tsx")
    m_axis = re.search(r"export const AXIS_MAX = (\d+);", open(pbf, encoding="utf-8").read())
    if not m_axis:
        sys.exit(f"build_data: could not read AXIS_MAX from {pbf}; nothing written.")
    pay_axis_max = int(m_axis.group(1))
    hp = headline["pay"]
    if not (0 <= hp["p05"] <= hp["median"] <= hp["p95"] <= pay_axis_max):
        sys.exit(f"build_data: headline pay needs 0 <= p05 {hp['p05']} <= median {hp['median']} "
                 f"<= p95 {hp['p95']} <= AXIS_MAX {pay_axis_max}; nothing written.")
    # Pay story step 3 words rho from 0 ("hardly related") to 1 ("closely related"); a
    # negative (or NaN) rho would need different words.
    if not (0 <= rho <= 1):
        sys.exit(f"build_data: headline rho {rho} is outside the 0-to-1 range the home page's "
                 "pay story has words for; nothing written.")
    # 03 quotes a highest and a lowest group: at least two groups need a figure for the
    # latest quarter.
    latest_major = [g["series"][-1] for g in demand_major["groups"].values()]
    if any(x["period_start"] != q_end for x in latest_major):
        sys.exit(f"build_data: a major-group series does not end at {q_end}; nothing written.")
    major_with_yoy = sum(1 for x in latest_major if x["yoy_pct"] is not None)
    if major_with_yoy < 2:
        sys.exit(f"build_data: only {major_with_yoy} major group(s) have yoy_pct for {q_end}; the home "
                 "page needs a highest and a lowest; nothing written.")

    attribution_todos = [ln.strip() for ln in attribution_internal.splitlines() if ln.strip().startswith("TODO")]
    meta = {
        "generated_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "counts": {
            "records": RECORD_COUNT,
            "published": len(published),
            "excluded": [{"code": c, "title": tah_by[c]["title_en"], "reason": why}
                         for c, why in sorted(EXCLUDED.items())],
            "note": (f"records = occupations returned by the Tahatū API, kept in full in "
                     f"crosswalk_tahatu_anzsco.csv. published = records minus the exclusions "
                     f"listed here, which are a publication decision made in build_data.py."),
        },
        "data_as_of": {
            t: {"family": fam, "period_end": ends[t],
                **({"quarter": next(r["quarter"] for r in (q_index if t == "fact_vacancy_index_quarterly"
                                                           else occ_change) if r["period_start"] == ends[t])}
                   if fam == "quarterly" else {"month": quarter_label(ends[t])})}
            for fam, tables in FAMILIES.items() for t in tables
        },
        "data_as_of_note": (f"period_end is the last month of the latest window: for quarterly "
                            f"tables {q_end} means the {q_end_label} quarter, which ends that month. "
                            f"Families come from different MBIE downloads and may end on different periods."),
        "mapping_tiers": {str(k): {"label": v,
                                   "count": sum(1 for o in listing if o["mapping_tier"] == k)}
                          for k, v in TIERS.items()},
        "demand_modes": dict(Counter(o["demand_mode"] for o in listing)),
        "comparisons": comparisons,
        "headline": headline,
        "pay_disclaimer": PAY_DISCLAIMER,
        "attribution_text": attribution,
        "attribution_sections": attribution_sections,
        "contract": [
            "demand is never rendered without mapping (tier_label shown; reason available verbatim).",
            "mapping.demand.banner, when not null, is shown at chart-title level above the chart, "
            "never as a footnote; the chart title names the major group, not the occupation.",
            "confidence is not published.",
            "index levels are compared only within one series over time; no ranking, shares or "
            "level-based colouring.",
            "every data view shows data_as_of for its source table from this file.",
            "gaps are not drops: demand/unit series carry null for unpublished quarters; a line "
            "never crosses null, never goes to zero, is never interpolated; an occupation's own "
            "line ends at its last non-null quarter with an end-point marker, blank after it.",
            "in mode unit_unpublished the occupation's own series is the chart; the major-group "
            "series is at most a visually secondary comparison line labelled as the major group.",
            "comparison percentiles are positions among published Tahatū occupations (see "
            "comparisons); null means outside the comparison, never 0. demand_direction is "
            "never ranked or sorted by size of change.",
        ],
        "demand_rules": {
            "min_own_quarters": MIN_OWN_QUARTERS,
            "modes": {
                "unit": "published in the latest quarter: own series",
                "unit_unpublished": f"not published in the latest quarter, published in >= "
                                   f"{MIN_OWN_QUARTERS} quarters: own series up to its last quarter",
                "unit_sparse": f"not published in the latest quarter, published in < "
                               f"{MIN_OWN_QUARTERS} quarters: major group",
                "major_fallback": "true unit group outside the MBIE menu (absent_code): major group",
                "none": "no ANZSCO group: no demand chart",
            },
        },
    }
    # meta.json is public (/data/meta.json). Internal to-dos live in CLAUDE.md and
    # ATTRIBUTION.txt, never here.
    leaks = todo_markers(meta)
    if leaks:
        sys.exit("build_data: meta.json would publish internal to-dos at "
                 + ", ".join(leaks) + "; nothing written.")
    # ---------------- invariants the analysis and home pages rely on ----------------
    # Asserted here so the frontend never has to throw (CLAUDE.md: build time, not render time).
    # majorChanges(): every major group ends on the quarter meta says the index runs to.
    idx_quarter = meta["data_as_of"]["fact_vacancy_index_quarterly"]["quarter"]
    off = {c: g["series"][-1]["quarter"] for c, g in demand_major["groups"].items()
           if g["series"][-1]["quarter"] != idx_quarter}
    if off:
        sys.exit(f"build_data: major groups {off} do not end at {idx_quarter}, the quarter meta.json "
                 "says the index runs to; nothing written.")
    # industryChanges() (section 05): the same, for the ten industry series.
    off = {i["name"]: i["series"][-1]["quarter"] for i in demand_industry["industries"]
           if i["series"][-1]["quarter"] != idx_quarter}
    if off:
        sys.exit(f"build_data: industries {off} do not end at {idx_quarter}, the quarter meta.json "
                 "says the index runs to; nothing written.")
    # skillChanges() (section 06): the same, for the five skill levels.
    off = {s["name"]: s["series"][-1]["quarter"] for s in demand_skill["levels"]
           if s["series"][-1]["quarter"] != idx_quarter}
    if off:
        sys.exit(f"build_data: skill levels {off} do not end at {idx_quarter}, the quarter meta.json "
                 "says the index runs to; nothing written.")
    # demandModeCounts() / CoveragePanel: the five modes, and only they, cover every published occupation.
    mode_names = set(meta["demand_rules"]["modes"])
    if set(meta["demand_modes"]) - mode_names:
        sys.exit(f"build_data: unknown demand modes {sorted(set(meta['demand_modes']) - mode_names)}; nothing written.")
    if sum(meta["demand_modes"].values()) != meta["counts"]["published"]:
        sys.exit(f"build_data: demand_modes sum to {sum(meta['demand_modes'].values())}, not the "
                 f"{meta['counts']['published']} published occupations; nothing written.")
    # fiveNumbers(): every row drawn in analysis 01 (all, then each field) and 02 (each
    # training band, read from PayByTraining.tsx) is non-empty, and each nearest-rank value
    # reproduces its quantile counted the mid-rank way (below/n < q <= (below+equal)/n).
    # The analysis page's section list (analysisSections.ts) makes its sticky strip and the home
    # page's sentence describing the analysis; it must name the sections AnalysisPage.tsx draws,
    # in the same order, or that sentence goes stale again (it once listed merged / removed ones).
    pages = os.path.join(root, "web", "src", "pages")
    listed = re.findall(r"\{ id: '([^']+)', numbers: ",
                        open(os.path.join(pages, "analysisSections.ts"), encoding="utf-8").read())
    drawn = re.findall(r'<section className="sec[^"]*" id="([^"]+)"',
                       open(os.path.join(pages, "AnalysisPage.tsx"), encoding="utf-8").read())
    if not listed or listed != drawn:
        sys.exit(f"build_data: analysisSections.ts lists sections {listed}, AnalysisPage.tsx draws "
                 f"{drawn}; nothing written.")
    # Section numbers. Every number shown on the site (eyebrows, the strip, the home page's tags,
    # cross-references) comes from sectionNo() / sectionTag() / sectionStrip() over this list, so
    # they run 01, 02, ... in page order. Checked here: the list gives every section a number
    # count and the numbers it yields neither repeat nor skip; every id the site asks a number or
    # tag for is in the list (vite build does not type-check, so a wrong id would reach the
    # site as a blank); every section the home page tags has a tag; and no section number is
    # written by hand anywhere in web/src outside comments (that is how two 05s would appear).
    sec_src = open(os.path.join(pages, "analysisSections.ts"), encoding="utf-8").read()
    entries = re.findall(r"\{ id: '([^']+)', numbers: (\d+), strip: '[^']*'(?:, tag: '([^']*)')?, summary: ",
                         sec_src)
    sec_errs = []
    if [e[0] for e in entries] != listed:
        sec_errs.append(f"could not read numbers / tag for every section in analysisSections.ts "
                        f"(read {[e[0] for e in entries]}, ids {listed})")
    shown, nxt = [], 1
    for _, k, _ in entries:
        if int(k) not in (1, 2):
            sec_errs.append(f"a section takes {k} numbers (1 or 2 expected)")
        shown += list(range(nxt, nxt + int(k)))
        nxt += int(k)
    if len(set(shown)) != len(shown) or shown != list(range(1, len(shown) + 1)):
        sec_errs.append(f"section numbers {shown} repeat or skip")
    tags = {e[0]: e[2] for e in entries}
    web_src = os.path.join(root, "web", "src")
    # a two-digit 01-09 (or 03–04) standing alone: not part of a date, time, decimal, path or code
    hand_no = re.compile(r"(?<![\w\-:/#])(?<!\d\.)0[1-9](?:–0[1-9])?(?![\w\-:%/]|\.\d)")
    for d, _, fs in os.walk(web_src):
        for f in sorted(fs):
            if not f.endswith((".ts", ".tsx")):
                continue
            path = os.path.join(d, f)
            rel = os.path.relpath(path, root).replace(os.sep, "/")
            src = open(path, encoding="utf-8").read()
            for fn, sid in re.findall(r"\b(sectionNo|sectionTag|sectionStrip)\('([^']*)'\)", src):
                if sid not in tags:
                    sec_errs.append(f"{rel}: {fn}('{sid}') names no section in analysisSections.ts")
                elif fn == "sectionTag" and not tags[sid]:
                    sec_errs.append(f"{rel}: sectionTag('{sid}') but that section has no tag")
            # blank out comments, keeping line breaks so line numbers stay right
            code = re.sub(r"/\*.*?\*/", lambda m: "\n" * m.group().count("\n"), src, flags=re.S)
            code = re.sub(r"(?m)(^|\s)//.*$", r"\1", code)
            for i, line in enumerate(code.split("\n"), 1):
                m = hand_no.search(line)
                if m:
                    sec_errs.append(f"{rel}:{i}: section number '{m.group()}' written by hand; "
                                    f"use sectionNo() / sectionTag() from analysisSections.ts")
    if sec_errs:
        sys.exit("build_data: section numbering checks failed; nothing written.\n  " + "\n  ".join(sec_errs[:20]))
    pbt = os.path.join(root, "web", "src", "components", "PayByTraining.tsx")
    bands = [(int(lo), int(hi)) for lo, hi in
             re.findall(r"\{ key: '[^']+', name: '[^']+', lo: (\d+), hi: (\d+) \}", open(pbt, encoding="utf-8").read())]
    if not bands:
        sys.exit(f"build_data: could not read TRAINING_BANDS from {pbt}; nothing written.")
    with_pay = [o for o in listing if o["pay_mid_band_midpoint"] is not None]
    rows = {"01 all": [o["pay_mid_band_midpoint"] for o in with_pay]}
    for o in with_pay:
        if o["field"]:
            rows.setdefault(f"01 field {o['field']['code']}", []).append(o["pay_mid_band_midpoint"])
    in_bands = 0
    for lo, hi in bands:
        vals = [o["pay_mid_band_midpoint"] for o in with_pay
                if o["training"]["max_years"] is not None and lo <= o["training"]["max_years"] <= hi]
        rows[f"02 band {lo}-{hi}"] = vals
        in_bands += len(vals)
    if in_bands != sum(1 for o in with_pay if o["training"]["max_years"] is not None):
        sys.exit("build_data: training bands in PayByTraining.tsx do not cover every occupation "
                 "with pay and training years exactly once; nothing written.")
    five_bad = []
    for name, vals in rows.items():
        if not vals:
            five_bad.append(f"{name}: empty")
            continue
        sv = sorted(vals)
        for q in (0, 0.25, 0.5, 0.75, 1):
            v = nearest_rank(sv, q)
            below = sum(1 for x in sv if x < v)
            if not (below == 0 if q == 0 else straddles(sv, v, q)):
                five_bad.append(f"{name}: q {q} value {v}")
    if five_bad:
        sys.exit("build_data: five-number checks failed; nothing written.\n  " + "\n  ".join(five_bad[:20]))
    # payByTraining(): an occupation without training years must be Tahatū's "No specific
    # training", and only then (otherwise 02 would silently drop it).
    odd_training = [o["code"] for o in listing
                    if (o["training"]["max_years"] is None) != bool(o["training"]["no_specific_training"])]
    if odd_training:
        sys.exit(f"build_data: training years missing without 'No specific training' (or the reverse) "
                 f"for {odd_training[:10]}; nothing written.")
    # placeAmong() on the detail pages: counting below / equal among the published values
    # must reproduce each published (1 dp) mid-rank percentile, so the plain-words line
    # and the small-print number can never disagree.
    place_bad = []
    for val_key, pct_key in (("pay_mid_band_midpoint", "pay_mid_band_midpoint_percentile"),
                             ("training_max_years", "training_max_years_percentile")):
        get = ((lambda o: o["training"]["max_years"]) if val_key == "training_max_years"
               else (lambda o: o["pay_mid_band_midpoint"]))
        pool = [get(o) for o in listing if get(o) is not None]
        for o in listing:
            v, pub_pct = get(o), o[pct_key]
            if (v is None) != (pub_pct is None):
                place_bad.append(f"{o['code']} {pct_key}: value {v}, percentile {pub_pct}")
                continue
            if v is None:
                continue
            below = sum(1 for x in pool if x < v)
            same = sum(1 for x in pool if x == v)
            pct = 100 * (below + 0.5 * same) / len(pool)
            if abs(pct - pub_pct) > 0.05 + 1e-9:
                place_bad.append(f"{o['code']} {pct_key}: counted {pct:.2f}, published {pub_pct}")
    if place_bad:
        sys.exit("build_data: percentile placement checks failed; nothing written.\n  " + "\n  ".join(place_bad[:20]))
    # HeroLines: eight major groups, all on one quarter axis, each starting at 100 in 2010Q4.
    # etl_jobs_online.py asserts the 100 for all 286 series; asserted again here because
    # this script reads the out/ CSVs, which can change without the ETL being rerun.
    hero_groups = demand_major["groups"]
    if len(hero_groups) != 8:
        sys.exit(f"build_data: demand/major.json has {len(hero_groups)} major groups, not 8; nothing written.")
    hero_axis = [p["quarter"] for p in next(iter(hero_groups.values()))["series"]]
    for code, g in hero_groups.items():
        if [p["quarter"] for p in g["series"]] != hero_axis:
            sys.exit(f"build_data: major group {code} is not on the same quarter axis as the others; nothing written.")
        if g["series"][0]["quarter"] != "2010Q4" or g["series"][0]["index_value"] != 100.0:
            sys.exit(f"build_data: major group {code} does not start at 100 in 2010Q4; nothing written.")

    repeated = [c for c, d in details.items()
                if len({t["minor_code"] for t in d["what"]["tasks"]}) != len(d["what"]["tasks"])]
    if repeated:
        sys.exit(f"build_data: what.tasks repeats a minor group in {repeated[:10]}; nothing written.")
    with_yoy = sum(1 for o in listing if o["latest_annual_pct_change"] is not None)
    unit_mode = sum(1 for o in listing if o["demand_mode"] == "unit")
    full_pay = sum(1 for o in listing if o["pay"] and all(v is not None for v in o["pay"].values()))
    if with_yoy != unit_mode or full_pay != sum(1 for o in listing if o["has_pay"]):
        sys.exit(f"build_data: latest annual change set for {with_yoy} occupations vs {unit_mode} in "
                 f"mode unit; full pay for {full_pay} vs has_pay "
                 f"{sum(1 for o in listing if o['has_pay'])}; nothing written.")
    # comparisons: populations counted independently of the code that built them
    n_pay = sum(1 for o in listing if o["has_pay"])
    n_years = sum(1 for o in listing if o["training"]["max_years"] is not None)
    n_nst = sum(1 for o in listing if o["training"]["no_specific_training"])
    pct_keys = ("pay_mid_band_midpoint_percentile", "pay_mid_band_midpoint_percentile_in_field",
                "training_max_years_percentile")
    cmp_errors = []
    for o in listing:
        for k in pct_keys:
            v = o[k]
            if v is not None and not (isinstance(v, (int, float)) and 0 <= v <= 100):
                cmp_errors.append(f"{o['code']}: {k}={v!r} outside 0-100")
        if not o["has_pay"] and any(o[k] is not None for k in ("pay_mid_band_midpoint",
                                                               "pay_mid_band_midpoint_percentile",
                                                               "pay_mid_band_midpoint_percentile_in_field")):
            cmp_errors.append(f"{o['code']}: no pay but a pay comparison is set")
        if o["training"]["max_years"] is None and o["training_max_years_percentile"] is not None:
            cmp_errors.append(f"{o['code']}: no training years but a training percentile is set")
        if (o["demand_mode"] == "unit") != (o["demand_direction"] is not None):
            cmp_errors.append(f"{o['code']}: demand_direction {o['demand_direction']!r} "
                              f"with demand_mode {o['demand_mode']}")
        if o["field"] is None and o["pay_mid_band_midpoint_percentile_in_field"] is not None:
            cmp_errors.append(f"{o['code']}: no field but an in-field percentile is set")
    n_pay_pct = sum(1 for o in listing if o["pay_mid_band_midpoint_percentile"] is not None)
    n_years_pct = sum(1 for o in listing if o["training_max_years_percentile"] is not None)
    n_in_field = sum(1 for o in listing if o["pay_mid_band_midpoint_percentile_in_field"] is not None)
    if n_pay_pct != n_pay:
        cmp_errors.append(f"pay percentile set for {n_pay_pct}, has_pay {n_pay}")
    if n_years_pct != n_years or n_years + n_nst != len(listing):
        cmp_errors.append(f"training percentile set for {n_years_pct}, with years {n_years}, "
                          f"no specific training {n_nst}, published {len(listing)}")
    if n_in_field != sum(1 for o in listing if o["has_pay"] and o["field"]):
        cmp_errors.append(f"in-field pay percentile set for {n_in_field}")
    if cmp_errors:
        sys.exit("build_data: comparison checks failed; nothing written.\n  " + "\n  ".join(cmp_errors[:20]))
    field_counts = Counter(o["field"]["code"] for o in listing if o["field"])
    grouped = sum(1 for c in published if bridge_by.get(c))
    no_field = sum(1 for o in listing if o["field"] is None)
    if sum(field_counts.values()) != grouped or no_field != len(published) - grouped:
        sys.exit(f"build_data: field members {sum(field_counts.values())} vs occupations with bridge "
                 f"rows {grouped}; no field {no_field} vs without bridge rows "
                 f"{len(published) - grouped}; nothing written.")

    # Comparison page (#/compare/<a>/<b>, web/src/pages/ComparePage.tsx). It compares only
    # published occupations: the listing is exactly the published set, with a detail file each.
    # Two occupations with the same demand_series show one chart, not two: so equal keys must
    # mean the very same series (same unit file, or same major group), same mode for a unit key,
    # and a key exactly when there is a chart to draw.
    cmp_errs = []
    if [o["code"] for o in listing] != published or set(details) != set(published) or set(EXCLUDED) & set(details):
        cmp_errs.append("listing / detail files / published set differ, or an excluded code is published")
    series_seen = {}
    for o in listing:
        d = details[o["code"]]["mapping"]["demand"]
        k = o["demand_series"]
        src = (d["unit"]["file"] if k and k.startswith("unit:") else
               d["major"]["code"] if k else None)
        if (k is None) != (d["mode"] == "none"):
            cmp_errs.append(f"{o['code']}: demand_series {k!r} with mode {d['mode']}")
        if k and k.startswith("unit:") and src != f"demand/unit/{k[5:]}.json":
            cmp_errs.append(f"{o['code']}: {k} but unit file {src}")
        if k and k.startswith("major:") and src != k[6:]:
            cmp_errs.append(f"{o['code']}: {k} but major group {src}")
        if k:
            first = series_seen.setdefault(k, (o["code"], d["mode"] if k.startswith("unit:") else None, src))
            if first[2] != src or (k.startswith("unit:") and first[1] != d["mode"]):
                cmp_errs.append(f"{o['code']} and {first[0]} share {k} but not one series ({src} vs {first[2]})")
    if cmp_errs:
        sys.exit("build_data: comparison-page checks failed; nothing written.\n  " + "\n  ".join(cmp_errs[:20]))

    # Every file this build writes, in one list, so the README check below counts exactly
    # what is written.
    outputs = [("meta.json", meta), ("occupations.json", listing)]
    outputs += [(os.path.join("occupation", f"{c}.json"), d) for c, d in details.items()]
    outputs += [(os.path.join("demand", "unit", f"{code}.json"), d) for code, d in demand_unit.items()]
    outputs += [(os.path.join("demand", "major.json"), demand_major),
                (os.path.join("demand", "industry.json"), demand_industry),
                (os.path.join("demand", "skill.json"), demand_skill)]

    # Tripwire: the monthly annual change's placeholder months. MBIE's monthly file writes 0.0
    # for months with no month a year earlier (the first 12, from the May 2007 base): no
    # measurement, but it reads like one. etl_jobs_online.py writes them empty. Nothing on the
    # site uses this table yet; this is for the day something does. (1) They must still be
    # empty in out/ (an old ETL run or a hand edit would bring the zeros back). (2) No output
    # may carry a number as an annual change for one of those months: a point {month-ish key:
    # a placeholder month, change-ish key: a number}, or a period list beside a value list
    # with a number at a placeholder month's position. A null there is fine; so is leaving the
    # months out. Same rule as the ETL: the year-earlier month, not a list of dates.
    def year_earlier(iso):
        y, m = iso[:4], iso[5:7]
        return f"{int(y) - 1}-{m}"
    nat_months = {r["period_start"][:7] for r in m_nat}
    placeholder = {r["period_start"][:7] for r in m_nat if year_earlier(r["period_start"]) not in nat_months}
    trip = [f"out/fact_national_annual_change_monthly.csv: {r['period_start']} has "
            f"{r['annual_pct_change']!r}, but there is no month a year earlier: it must be empty (re-run "
            f"etl_jobs_online.py)"
            for r in m_nat if r["period_start"][:7] in placeholder and r["annual_pct_change"].strip() != ""]
    change_key = re.compile(r"change|yoy|pct", re.I)
    def at_placeholder(v):
        return isinstance(v, str) and re.match(r"\d{4}-\d{2}", v) is not None and v[:7] in placeholder
    def is_num(v):
        return isinstance(v, (int, float)) and not isinstance(v, bool)
    def walk(obj, rel, path):
        if isinstance(obj, dict):
            if any(at_placeholder(v) for v in obj.values()):
                for k, v in obj.items():
                    if change_key.search(k) and is_num(v):
                        trip.append(f"{rel} {path}: {k} = {v} for "
                                    f"{next(x for x in obj.values() if at_placeholder(x))}")
            lists = {k: v for k, v in obj.items() if isinstance(v, list)}
            for pk, pv in lists.items():
                hits = [i for i, x in enumerate(pv) if at_placeholder(x)]
                for k, v in lists.items():
                    if k != pk and change_key.search(k) and len(v) == len(pv):
                        for i in hits:
                            if is_num(v[i]):
                                trip.append(f"{rel} {path}.{k}[{i}] = {v[i]} for {pv[i]}")
            for k, v in obj.items():
                walk(v, rel, f"{path}.{k}")
        elif isinstance(obj, list):
            for i, v in enumerate(obj):
                walk(v, rel, f"{path}[{i}]")
    for rel, obj in outputs:
        walk(obj, rel.replace(os.sep, "/"), "")
    if trip:
        sys.exit("build_data: an annual change is set for a month with no month a year earlier "
                 "(MBIE's placeholder 0.0: no figure, not zero); nothing written.\n  " + "\n  ".join(trip[:20]))

    # README drift check (etl/readme_facts.py): every data-determined number in README.md
    # must equal what this build would publish, and every anchor must still be found.
    # Errors stop the build like the checks above; the one dated record (the fresh-clone
    # file count) only warns, after the write.
    import readme_facts
    readme_errors, readme_warnings = readme_facts.check(
        os.path.join(root, "README.md"),
        {"root": root, "listing": listing, "meta": meta, "files": len(outputs)})
    if readme_errors:
        sys.exit("build_data: README.md does not match the data; nothing written.\n  "
                 + "\n  ".join(readme_errors))

    # ---------------- write (temp dir, then swap) ----------------
    build = os.path.join(root, "build")
    final = os.path.join(build, "data")
    tmp = os.path.join(build, f"data.tmp-{os.getpid()}")
    if os.path.isdir(build):
        for name in os.listdir(build):          # leftovers from an interrupted run
            if name.startswith("data.tmp-"):
                shutil.rmtree(os.path.join(build, name), ignore_errors=True)
    os.makedirs(os.path.join(tmp, "occupation"))
    os.makedirs(os.path.join(tmp, "demand", "unit"))

    def dump(rel, obj):
        with open(os.path.join(tmp, rel), "w", encoding="utf-8", newline="\n") as f:
            json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))

    for rel, obj in outputs:
        dump(rel, obj)
    n_written = sum(len(fs) for _, _, fs in os.walk(tmp))
    assert n_written == len(outputs), (n_written, len(outputs))

    # every pointer in a detail file must resolve
    for c, d in details.items():
        dm = d["mapping"]["demand"]
        for part in ("unit", "major"):
            if dm[part] and not os.path.exists(os.path.join(tmp, dm[part]["file"])):
                shutil.rmtree(tmp)
                sys.exit(f"build_data: {c} points at missing {dm[part]['file']}; nothing written.")
    n_files = len(os.listdir(os.path.join(tmp, "occupation")))
    assert n_files == len(published), (n_files, len(published))

    # Headline check with the frontend's own code (web/scripts/check-headline.mjs runs
    # headline.ts verifyHeadline + PayByTraining.payByTraining through Vite's module runner),
    # on the files just written to tmp, before they are swapped in. Same function the analysis
    # page and the home page's pay story call at render time; that check stays too (it covers
    # data replaced after the build). Not a Python copy: two copies would drift. If Node or
    # web/node_modules is missing the build stops (a check that did not run is not a pass).
    node = shutil.which("node")
    script = os.path.join(root, "web", "scripts", "check-headline.mjs")
    if not node or not os.path.isdir(os.path.join(root, "web", "node_modules", "vite")):
        shutil.rmtree(tmp, ignore_errors=True)
        sys.exit("build_data: the headline check needs Node and web/node_modules "
                 "(cd web && npm ci); it did not run, so nothing written.")
    import subprocess
    try:
        r = subprocess.run([node, script, tmp], cwd=root, timeout=300)
        rc = r.returncode
    except (OSError, subprocess.TimeoutExpired) as e:
        rc, err = None, e
    if rc != 0:
        shutil.rmtree(tmp, ignore_errors=True)
        why = f"exit code {rc}" if rc is not None else f"could not run ({err})"
        sys.exit(f"build_data: meta.headline does not match the frontend's headline.ts "
                 f"verifyHeadline ({why}); nothing written.")

    old = os.path.join(build, "data.old")
    try:
        if os.path.exists(old):
            shutil.rmtree(old)
        if os.path.exists(final):
            os.rename(final, old)
        try:
            os.rename(tmp, final)
        except OSError:
            if os.path.exists(old) and not os.path.exists(final):
                os.rename(old, final)          # put the previous build back
            raise
    except OSError as e:
        shutil.rmtree(tmp, ignore_errors=True)
        sys.exit(f"build_data: could not swap in the new build ({e}). On Windows this usually "
                 f"means something has build/data open (a shell cd'd into it, an editor, a dev "
                 f"server). Previous build left in place.")
    shutil.rmtree(old, ignore_errors=True)

    print(f"records {RECORD_COUNT}, published {len(published)}, excluded {sorted(EXCLUDED)}")
    print("data_as_of:", {t: v["period_end"] for t, v in meta["data_as_of"].items()})
    print("mapping tiers:", {k: v["count"] for k, v in meta["mapping_tiers"].items()})
    print(f"Tahatū fields: {grouped} with a field, {no_field} without (no bridge rows);",
          dict(sorted(field_counts.items())))
    print(f"demand modes (min_own_quarters={MIN_OWN_QUARTERS}):",
          {k: meta["demand_modes"].get(k, 0)
           for k in ("unit", "unit_unpublished", "unit_sparse", "major_fallback", "none")})
    print(f"comparisons: pay {n_pay_pct} (in field {n_in_field}), training years {n_years_pct} "
          f"(no specific training {n_nst}), demand direction",
          dict(Counter(o["demand_direction"] for o in listing if o["demand_direction"])),
          f"flat band ±{FLAT_BAND_PCT}%")
    print(f"wrote {final}: meta.json, occupations.json, {len(details)} occupation/, "
          f"{len(demand_unit)} demand/unit/, demand/major.json, demand/industry.json, "
          f"demand/skill.json")
    for todo in attribution_todos:
        print("WARNING (ATTRIBUTION.txt, not published):", todo, file=sys.stderr)
    for w in readme_warnings:
        print("WARNING (README.md):", w, file=sys.stderr)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
