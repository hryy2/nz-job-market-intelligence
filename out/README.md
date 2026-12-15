# NZ Job Market Intelligence — Data Layer

ETL over the **MBIE Jobs Online** public release, producing tidy long-format tables
for the trend/demand side of the app.

Run: `python3 -I etl_jobs_online.py <data_dir> <out_dir>`

---

## Output tables

| Table | Rows | Grain | Measure |
|---|---|---|---|
| `fact_vacancy_index_quarterly.csv` | 18,018 | quarter × scope × dim_type × dim_value | index (Dec-2010 qtr = 100) + `yoy_pct` |
| `fact_vacancy_index_monthly.csv` | 7,161 | month × dim_type × dim_value | index (May-2007 = 100) |
| `fact_national_annual_change_monthly.csv` | 231 | month | national annual % change |
| `fact_occupation_annual_change.csv` | 11,507 | quarter × ANZSCO 4-digit | annual % change |
| `dim_occupation.csv` | 250 | ANZSCO 4-digit | title, major group, coverage % |
| `dim_region.csv` | 10 | region | code, island |
| `dim_skill_level.csv` | 5 | skill level | rank |

`dim_type` is one of `region`, `industry`, `occupation_group`, `skill_level`, `composite` —
the source packs all four dimensions into one `KEYBB` column, so the ETL classifies them.

286 series × 63 quarters = 18,018 rows, no gaps, nothing dropped.

---

## The constraint that shapes the whole product

**Jobs Online publishes no absolute numbers.** Every value is an index or a percentage
change. Worse, *each series is rebased to 100 independently* at the Dec-2010 quarter.

So:

| | |
|---|---|
| ✅ Valid | "Auckland IT advertising is down 45% from its 2010 level" |
| ✅ Valid | "IT grew 7.6% year-on-year while Hospitality fell 8.6%" |
| ❌ Invalid | "Auckland has more IT vacancies than Wellington" |
| ❌ Invalid | "IT is 12% of all vacancies" — shares cannot be computed |
| ❌ Invalid | ranking regions or industries by index level |

Any dashboard tile showing "number of jobs" or a pie chart of market share would be
fabricated. The honest framing is **momentum**: direction, velocity, recovery.
Absolute scale has to come from a different source (Stats NZ employment counts),
and pay from Tahatū.

### Other caveats

- Jobs Online counts online **advertisements**, not vacancies or hires. Long-run growth
  partly reflects advertising moving onto the internet, not just labour demand.
- The monthly series is strongly seasonal — June peaks, December troughs. Compare
  year-on-year, never month-on-month.
- The monthly release has only **5 broad regions**; the quarterly has **10**. Don't join them.
- Occupation coverage is **not a fixed 250**. 250 is the number of ANZSCO 4-digit groups
  MBIE has ever published; the number published in any one quarter varies (150–237 over
  the whole series; 236 in the June 2023 quarter, falling to 190 in June 2025, in the
  June 2026 download — recount with each refresh). A missing occupation is
  **suppressed for low ad volume**, not zero demand. Filter with `dim_occupation.coverage_pct`.
- **Coverage changes do not necessarily reflect the market.** The 2023–2025 fall in
  published groups coincides with a cooling job market, but MBIE has rebuilt its Jobs Online
  processing pipeline, so a change in coverage may also be a change in method. This caveat
  is stated here once; the app's per-occupation banners state only facts (last quarter
  published, quarters since, MBIE's suppression rule) and never "demand fell".
- `SkilledIndex` / `UnskilledIndex` are MBIE composite headline indices, *not* the sum
  of the five `skill_level` series. Keep them separate.
- `period_start` is the first month of the window: `2026-06-01` = the Apr–Jun 2026 quarter.

---

## Source files

| File | Status |
|---|---|
| `jobsonlineallunadjustedquarterlydataconsolidatedjune2026.csv` | used |
| `jolmonthlyunadjustedseriesfrommay2007july2026.csv` | used |
| `jobsonlinedetailedoccupationaldatajune2026quarter.csv` | used |
| `jobsonlinevacanciesbyskillsunadjustedquarterlyjune2026.xlsx` | **excluded — redundant** |

The xlsx was verified cell-by-cell against the consolidated CSV: all 3,150 values
(63 quarters × 10 regions × 5 skill levels) match exactly, and its other five sheets are
chartsheets with no data. The merged-header parsing it would have required is unnecessary.

The quarterly file was also verified to be the 3-month mean of the monthly series,
rebased on the Oct–Dec 2010 mean — reproduced to within 0.1 index points across all
test quarters. This is what established that the values are indices, not counts.

---

## Attribution

MBIE Jobs Online data is released by the Ministry of Business, Innovation and Employment.

Tahatū content, when added, requires this exact attribution (CC BY 4.0, per the TEC
API Agreement):

> This data is sourced from the Tertiary Education Commission through the Tahatū Career
> Navigator website (www.tahatu.govt.nz) and used under the CC BY 4.0 licence. All or some
> of the information has been modified by [name]. TEC has not approved, endorsed or tested
> these modifications. TEC will not be held accountable for any errors within this data.

Two further clauses affect the architecture: the agreement forbids passing the API or its
content on to others except under the licence, and excludes Tahatū logos, photos and videos
from the CC BY licence. So the app should **ingest and cache Tahatū data into its own store
and serve derived views with attribution** — not proxy the API through a public endpoint,
and not pull Tahatū imagery.

---

## Published JSON (`etl/build_data.py`)

`python3 -I etl/build_data.py` turns the tables above, the Tahatū tables and the
crosswalk into static JSON in `build/data/` (not committed — it carries Tahatū content).

**Two counts, kept apart on purpose:**

| Layer | Count | Where |
|---|---|---|
| Records | 854 | every occupation the Tahatū API returns; `crosswalk_tahatu_anzsco.csv` keeps all of them |
| Published | 853 | records minus `EXCLUDED` in `build_data.py` |

The one exclusion is T01144 "Needs an occupation", a placeholder whose description and
work activities are a copy of T01121 Environmental adviser. Excluding it is a publication
decision, not a data fix, so it lives only in `build_data.py`; `meta.json` lists it with
the reason. A build check fails if two published occupations share a description.

**Data as of** is computed per table and reported in `meta.json`. The quarterly tables
and the monthly tables come from different MBIE downloads and can end on different periods.

**Mapping tiers** shown to users: verified (ABS index lookup or manual review),
model-inferred with the ABS title index agreeing, and model-inferred only. Roughly 1 in 10
of the model-inferred-only mappings is expected to be wrong (measured error rate 6–12%).
Demand charts are always shown with their mapping tier, and a major-group fallback is
labelled at chart-title level as not being the occupation's own data.

**Unpublished quarters are gaps, not drops.** When MBIE stops publishing an occupation's
group, the page keeps that occupation's own series up to the last quarter it was
published, ends the line there with a marker and leaves the rest of the axis blank —
no line to zero, no interpolation. Only groups published in fewer than 5 quarters fall
back to the major group.
