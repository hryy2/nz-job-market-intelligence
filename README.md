# NZ Job Market Intelligence

**Live site: [nz-job-market-intelligence.pages.dev](https://nz-job-market-intelligence.pages.dev/)**

Explore 853 New Zealand occupations in one place. Search for an occupation to find out what the work involves, how people enter the field, what pay information is available, and how online job advertising for its related occupation group has changed over time.

This is a static portfolio project built from public data. It is not an official labour-market service. It is not affiliated with, approved by, or endorsed by TEC, USDOL/ETA, ABS, Stats NZ or MBIE.

![The home page: a four-step walkthrough of the pay data, one chart held still while the text explains it](docs/home.png)

## What the site covers

**Occupation pages.** Each of the 853 occupations has a page bringing together four kinds of information:

- **The work:** occupation descriptions and work activities.
- **Getting started:** entry requirements and training information.
- **Pay:** Tahatū's published pay range, where available.
- **Job-ad trends:** changes in online job advertising for the related ANZSCO group.

Pay information is available for 836 of the 853 occupations.

**Browse.** Search the full occupation list by title, te reo Māori name, related title or Tahatū code. Filter it by Tahatū's 12 fields, or sort it by pay, training time or annual change in job advertising.

**Compare.** View two occupations side by side, using the same four headings and scales. If both occupations map to the same ANZSCO group, the job-ad figures appear once because they share the same series. If a figure is unavailable for one occupation, the page identifies the missing source instead of leaving an unexplained blank.

![Two occupations side by side, on the same pay scale and the same annual-change axis](docs/compare.png)

**Analysis.** Six sections explore the data as a whole: pay by field; pay in relation to training time; annual change by ANZSCO major group, alongside the previous four years; annual change by industry; annual change by skill level; and the demand data available for each occupation.

## What I built

The site brings together four questions about a New Zealand occupation: what the work involves, how to enter the field, what the pay looks like, and how online job advertising has changed.

The information comes from public sources, but it is spread across datasets that use different occupation classifications. Combining them involved more than collecting the data. I had to work out how the sources could be linked, what each set of figures represents, and what the data cannot tell us.

- **Tahatū does not publish ANZSCO codes, while MBIE organises job-advertising data by ANZSCO.** I built a crosswalk to connect the two sources and checked suggested matches against the ABS title index. Each of the 853 occupation pages shows how its mapping was established, distinguishing model-inferred matches from those checked against the index or reviewed manually.

- **MBIE publishes an index, not a count of job advertisements.** Each series is independently set to 100 at its own December 2010 level. These figures cannot be used to compare market size, count vacancies or rank occupations by the number of advertisements. The site does not make those comparisons.

- **For the 250 detailed occupation groups, MBIE publishes annual percentage changes but no index series.** I tested whether those changes could be chained together to create a trend chart, but decided not to use that approach. It would create a synthetic index that looks like published data, even though MBIE does not publish such an index.

- **The language model's confidence labels are not shown.** Some mappings changed during review, including mappings the model had labelled high confidence. The reviewed cases were not a random sample, so these labels cannot be used to measure the model's accuracy. The site shows how each mapping was made and whether it was reviewed instead.

- **Missing MBIE figures are left missing.** The site does not replace them with zero, interpolate across gaps or guess why a figure is missing. Depending on the available data, an occupation's trend either stops at its last reported value or uses the broader ANZSCO major-group trend; the page labels which one is shown. One occupation has no ANZSCO group, so it has no job-ad chart. Its page explains why.

The development notes in `CLAUDE.md` document issues found during the project, how I investigated them, and what changed as a result.

I used AI coding tools to help with implementation. The decisions about how to combine the sources, validate the results and define what the available data could support were mine.

## Data limitations

The site is designed to help people explore occupation information and job-advertising trends. It cannot show how many vacancies exist or predict an individual's chances of getting a job.

- **The job-advertising figures are indexes, not job counts.** Each MBIE `AVI_SUM` series is independently indexed to 100 in its own December 2010 quarter. A value of 150 means that series is 50% above its own December 2010 level. It does not mean that the series has more advertisements than another series at 120. The data does not provide vacancy counts, market shares or a ranking by market size, and the site does not imply otherwise.
- **Four-digit occupation groups have annual percentage changes, not an index.** They can be compared by their rates of change only.
- **The site uses two types of annual change because MBIE publishes different data for different groups.** For the 250 four-digit occupation groups, MBIE publishes annual percentage changes but no index. The site therefore uses MBIE's published figures; there is no index series from which to calculate an alternative. For the eight ANZSCO major groups, ten industries, five skill levels and the all-jobs national total, MBIE publishes an index but no annual-change figure. The project calculates the annual change by comparing each quarter's index with the index for the same quarter a year earlier. This difference comes from the data MBIE releases, not from choosing one calculation method over another. MBIE's published figures appear in the Browse table's annual-change column and in each occupation's own demand chart. The project's calculated figures appear in the home page's job-ads summary, analysis sections 03 to 06, the major-group and all-jobs comparison lines on occupation and comparison pages, and the chart and headline figure for occupations whose own group has no usable MBIE series. Each location identifies which type of figure it shows.
- **The MBIE series contain gaps.** Across 250 groups and 60 quarters (2011Q4 to 2026Q3), 78% of group-quarter combinations have a published figure. The number of groups with a figure changes over time: 150 in the first quarter, 195 in the latest quarter, and between 150 and 237 over the full period. In this project, 99 occupations belong to groups with no figure in any of the last eight quarters. Across the full period, groups have returned to having published figures after at least eight consecutive quarters without one on 10 occasions; three of those cases involved group 7122.
- **The reason for the missing figures is unknown.** I could not find an explanation in MBIE's published material. The site shows missing values as gaps, not as zero or as evidence of low demand. If an occupation's own group has no figure for the latest quarter but has at least five earlier quarters with data, its line ends at the last available figure. Otherwise, the site shows the ANZSCO major-group trend and labels it as such.
- **MBIE's skill levels are shown as published, but their definition is unclear.** The five levels come from MBIE's data file. I could not find a definition from MBIE or confirmation that these levels divide the same advertisements as the eight ANZSCO major groups. The site therefore shows each skill level's own trend and does not compare the levels with the major groups.
- **The flat-trend band is defined by this project.** Annual changes between -5% and +5% are labelled as flat. MBIE does not define this range.
- **Pay figures are estimates provided by Tahatū.** Of the 853 occupations, 836 have a Tahatū pay range. The site shows the four annual pay points and displays Tahatū's note alongside the pay information:

  > Tahatū provides pay information as a guide for people thinking about entering or training for a job. It is an estimate only. Our pay information should not be used by employers or contractors to set pay rates or to use in pay negotiations or visa applications. Pay decisions depend on skills, experience, qualifications and what employers can pay.
  >
  > — Tahatū, https://tahatu.govt.nz/our-data (Pay data), checked 2026-12-16

- **The MBIE data is a snapshot.** The current site data runs to 2026Q3 for quarterly figures and 2026-11 for monthly figures. These were the latest periods MBIE had published when the project data was refreshed on 2026-12-21. MBIE releases new data monthly and quarterly, but this site is updated manually, so the figures will become out of date until the next refresh.

## How the data is processed

The data pipeline uses Python's standard library. Each stage produces files used by the next stage. One check in `etl/build_data.py` runs in Node instead: it recomputes the home page's pay figures with the website's own TypeScript (`web/scripts/check-headline.mjs`), so that stage also needs `npm install` in `web/`.

| Stage | Main scripts | Result |
|---|---|---|
| 1. Import Tahatū data | `etl/ingest_tahatu.py` | API cache, four occupation tables and attribution files |
| 2. Prepare ANZSCO reference data | `etl/verify_anzsco_occupations.py`, `etl/build_anzsco_index.py` | Checks for 1,032 six-digit occupations and a title index with 3,208 entries |
| 3. Match Tahatū occupations to ANZSCO | `etl/crosswalk_llm.py`, `etl/build_crosswalk_index_match.py`, `etl/apply_crosswalk_fixes.py`, `etl/apply_index_fixes.py` | One mapping row per Tahatū occupation, with its method and review status |
| 4. Process MBIE data | `etl/etl_jobs_online.py` | Seven long-format tables and `out/metadata.json` |
| 5. Build site data | `etl/build_data.py` | Static JSON files in `build/data/`; validation runs before files are written |
| 6. Build the website | `web/` | React and Vite static site; no server or API calls at runtime |

The MBIE quarterly index contains 286 series across 64 quarters (18,304 rows). The website reads generated static files and does not call the Tahatū API while running. Tahatū data is retrieved during ingestion, processed, and then served as static files. This design follows the project's interpretation of clause 3(c) of the TEC API agreement, which the project understands to restrict passing on the API and its content.

## Matching occupations to ANZSCO

Tahatū does not publish ANZSCO codes, while MBIE organises its job-advertising data by ANZSCO. To connect the datasets, the project creates its own crosswalk. This mapping was produced for the project; it is not an official concordance.

The mapping process works as follows:

1. A large language model (LLM) receives each Tahatū occupation's title, description, alternative titles and selected work activities, along with the 250 ANZSCO unit groups used in the MBIE data. The input text is trimmed as described in the Tahatū attribution below.
2. The model suggests one ANZSCO unit group.
3. The ABS ANZSCO title index is checked separately. The `index_agrees` field records whether the title lookup returns the same group.
4. Where the relevant group is not among the groups published by MBIE, the mapping retains the occupation's group separately. The site uses the broader ANZSCO major-group trend instead and labels it accordingly; it does not substitute a different unit group's data.
5. Mappings checked against the title index or reviewed manually are marked `reviewed=true`.

For the 853 occupations on the site, the mapping falls into three groups:

| Mapping status | Occupations |
|---|---:|
| Verified by ABS title-index lookup or manual review | 27 |
| Model-inferred; ABS title index agrees | 290 |
| Model-inferred only | 536 |

The model also returned a high, medium or low confidence label for each mapping. During review, 24 mappings were changed to a different group. The table below compares those changes with how often each label appeared across all 854 mapping rows:

| Model's label | Rows with that label | Changed in review | Share changed |
|---|---:|---:|---:|
| High | 481 | 5 | 1.0% |
| Medium | 243 | 7 | 2.9% |
| Low | 130 | 12 | 9.2% |

The label counts come from the pre-review file, `out/crosswalk_tahatu_anzsco.pre_fix.csv`; the current mapping file gives different counts, because review also changed some labels. A low-confidence mapping was about nine times more likely to change during review than a high-confidence mapping. This suggests the labels contain some signal, but the percentages are not error rates. Only mappings that could be checked against an ABS title match were reviewed. The accuracy of the remaining mappings is unknown, and no random sample has been checked.

The site does not show the model's confidence label for three reasons. Errors were found at every confidence level, including high. The mappings have not been checked against a random sample. The site instead shows how each match was made, which describes the mapping process rather than repeating the model's own estimate of its certainty.

There is no measured error rate for mappings inferred by the model alone. These mappings should therefore be treated as unverified.

## Data sources and attribution

| Source | Used for | Licence |
|---|---|---|
| Tahatū Career Navigator, Tertiary Education Commission (TEC) | Occupation descriptions, work activities, entry requirements, training time and pay ranges | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| MBIE Jobs Online | Online job-advertisement index and annual percentage change | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), our reading (see below) |
| ANZSCO Version 1.2, ABS / Stats NZ | Occupation classification and title index used to check occupation mappings | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), our reading (see below) |
| O*NET, USDOL/ETA, via Tahatū | Work-activity information included in Tahatū records | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Stats NZ Census, IDI and Inland Revenue data, via Tahatū | Underlying sources for Tahatū's pay information | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Each notice below identifies the source, includes its copyright line where one is provided, names the licence and links to it. The wording required by TEC and O*NET does not include a copyright line.

### Tahatū attribution

The following wording is included as required by the TEC API agreement:

> This data is sourced from the Tertiary Education Commission through the Tahatū Career Navigator website (www.tahatu.govt.nz) and used under the CC BY 4.0 licence. All or some of the information has been modified by NZ Job Market Intelligence. TEC has not approved, endorsed or tested these modifications. TEC will not be held accountable for any errors within this data.

**Changes made by this project**

> Modifications made in this project: Tahatū content has been restructured into tables and lists, and only some of its fields are used. The occupation text and pay figures shown here are Tahatū's own, not rewritten. Separately, to suggest an ANZSCO code for each occupation, a large language model (LLM) was given the occupation's title and description in full, its alternative titles cut to at most 160 characters, and the first eight of its work activities, each cut to at most 90 characters; any further work activities were left out. The LLM was used only for this mapping to ANZSCO codes and wrote none of the occupation text shown.
>
> Licence: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/

### Other source notices

The site also displays the following source notices.

**O*NET**

> This project includes information from O*NET OnLine by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the CC BY 4.0 license. O*NET® is a trademark of USDOL/ETA. This information was first modified by the Tertiary Education Commission for Tahatū, and has been further modified (restructured, and shortened or partly left out only in the excerpts used for ANZSCO mapping) by NZ Job Market Intelligence. USDOL/ETA has not approved, endorsed, or tested these modifications.
>
> Licence: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/

**ANZSCO (ABS / Stats NZ)**

> This project uses the Australian and New Zealand Standard Classification of Occupations (ANZSCO), Version 1.2, published jointly by the Australian Bureau of Statistics (ABS) and Stats NZ. © Commonwealth of Australia 2013 / © Crown Copyright New Zealand 2013. ABS and Stats NZ are acknowledged as the source. The classification content has not been modified. The ABS material is used under the Creative Commons Attribution 4.0 International licence. This work includes Stats NZ’s data which are licensed by Stats NZ for reuse under the Creative Commons Attribution 4.0 International licence.
>
> Licence: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/

**Stats NZ / IDI / Inland Revenue (Tahatū pay data)**

> This project includes information sourced from Stats NZ in accordance with the Data and Statistics Act 2022 and used under the CC BY 4.0 license. This information was first modified by the Tertiary Education Commission for Tahatū, and has been further modified (restructured) by NZ Job Market Intelligence. Stats NZ will not be held accountable for any error or inaccurate findings within the content.
>
> Census data: This project includes Census data, via Tahatū. Access to that data was provided by Stats NZ under conditions designed to give effect to the security and confidentiality provisions of the Data and Statistics Act 2022. The pay information is the work of the TEC, not Stats NZ or individual data suppliers.
>
> Integrated Data Infrastructure: This project includes Stats NZ data from the Integrated Data Infrastructure (IDI), via Tahatū. That data is not official statistics. The data has been created for research purposes from IDI which is carefully managed by Stats NZ.
>
> Inland Revenue tax data: Some of the pay information in this project is based in part on tax data supplied by Inland Revenue to Stats NZ under the Tax Administration Act 1994 for statistical purposes. Any discussion of data limitations or weaknesses is in the context of using the IDI for statistical purposes and is not related to the data's ability to support Inland Revenue's core operational requirements.
>
> Stats NZ data: Crown copyright ©. Licence: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/

**MBIE**

> Job vacancy index data: Jobs Online, Ministry of Business, Innovation and Employment (MBIE). Crown Copyright ©. Used under the Creative Commons Attribution 4.0 International licence. The data has been restructured by NZ Job Market Intelligence, and annual percentage changes for the index series have been calculated from it.
>
> Licence: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/

This project is not affiliated with, approved by, or endorsed by TEC, USDOL/ETA, ABS, Stats NZ or MBIE.

The attribution text is generated by `write_attribution()` in `etl/ingest_tahatu.py`. The site footer renders the sections in `out/attribution_public.json`, which the same function writes; `etl/build_data.py` checks at build time that those sections rebuild `out/attribution_public.txt` exactly.

### Licence terms for ANZSCO and MBIE data

The ANZSCO files and MBIE downloads do not include their own licence notices. The project has therefore referred to each publisher's website-wide copyright terms. The notes below explain the project's interpretation of those pages, checked on 2026-12-21; they are not statements made by ABS, Stats NZ or MBIE.

**ANZSCO.** ANZSCO is published jointly by ABS and Stats NZ, and every sheet of the downloaded title index carries two ownership lines, `© Commonwealth of Australia 2013` and `© Crown Copyright New Zealand 2013`. We read these as each owner holding its share, so we checked both owners' terms:

- [ABS copyright page](https://www.abs.gov.au/website-privacy-copyright-and-disclaimer): "All material presented on this website is provided under a Creative Commons Attribution 4.0 International licence", with listed exceptions. The only exception that names a classification is "Occupation Standard Classification for Australia (OSCA) branding and artwork", which covers OSCA's branding, not ANZSCO's content. The archived ANZSCO 1.2 page links to this page as "Creative commons".
- The same ABS page also says "Where no indication of licensing is provided within the product, full copyright terms will apply." That sentence closes a paragraph about customised data reports ABS prepares for individual clients, and we read it as not applying to files offered for public download.
- [Stats NZ copyright page](https://www.stats.govt.nz/about-us/copyright): "Unless otherwise specified, content we produce is licensed under the Creative Commons Attribution 4.0 International licence", except "photos, graphics, or logos, or anything with a specific copyright statement". We read the file's `© Crown Copyright New Zealand 2013` line as a notice of ownership, not a specific copyright statement of that kind, because the same page says "All material Stats NZ produces is protected by Crown copyright" and then licenses it.

Based on this interpretation, the project uses the ANZSCO content under CC BY 4.0. The attribution above follows the wording Stats NZ prescribes for content that has been adapted or included in a collection. The project's CSV files restructure the ABS files and combine them with other sources.

**MBIE.** The [MBIE copyright page](https://www.mbie.govt.nz/copyright) says: "Unless indicated otherwise for specific items or collections of content (either below or within specific items or collections), this copyright material is licensed for re-use under a Creative Commons Attribution 4.0 International Licence." The Jobs Online page has no licence statement of its own; its footer shows only "Crown copyright © 2026". We read the Jobs Online data as covered by the site-wide CC BY 4.0 licence. The page prescribes no attribution wording (it asks only that you "attribute it to the Ministry of Business, Innovation and Employment and abide by other licence terms"), so the MBIE notice above uses the general CC BY elements: source, copyright line, licence, link, and the changes made.

## Run locally

You can use the [live site](https://nz-job-market-intelligence.pages.dev/) without installing anything. The instructions below are for changing the code or running the data pipeline again.

**A fresh clone can build and run the website without Tahatū API credentials. Re-running the Tahatū data ingestion does require credentials from TEC.** The generated JSON in `build/data/` is committed to the repository, so you can skip `etl/build_data.py` and go straight to `cd web` in step 4. Rebuilding that JSON requires four Tahatū tables that are not included in the repository. They can only be generated by retrieving data from the Tahatū API with a client ID and key (step 1). Without those credentials, you can still run the MBIE ETL (step 2) and rebuild the ANZSCO title index (step 3).

### 1. Import Tahatū data

Copy `.env.example` to `.env` and add `TAHATU_API_KEY` and `TAHATU_CLIENT_ID`, or set these variables in your shell. Do not commit your credentials.

```bash
python -I etl/ingest_tahatu.py out
```

### 2. Refresh MBIE data (optional)

You only need this step when updating the MBIE data period. The seven processed MBIE tables are already included in `out/`.

Download the CSV files from [MBIE Jobs Online](https://www.mbie.govt.nz/business-and-employment/employment-and-skills/labour-market-reports-data-and-analysis/jobs-online), name them as listed in `data/README.txt`, and run:

```bash
python -I etl/etl_jobs_online.py data out
```

MBIE advises users to download the full data series rather than append only the latest data point (checked 2026-12-16). The ETL rebuilds the tables from the full files. The skills `.xlsx` file is not needed because its data is duplicated in the consolidated quarterly file.

### 3. Rebuild the ANZSCO title index (optional)

To regenerate `anzsco_v12_index.csv`, download **12200 ANZSCO Version 1.2 Index of principal titles, alternative titles and specialisations** from the Downloads tab on the [ABS ANZSCO Version 1.2 page](https://www.abs.gov.au/AUSSTATS/abs@.nsf/DetailsPage/1220.02013,%20Version%201.2?OpenDocument). Keep the downloaded filename, place the file in the repository root, then run:

```bash
python -I etl/build_anzsco_index.py
```

### 4. Build and start the site

```bash
cd web
npm install
cd ..
python -I etl/build_data.py   # only after changing the data; needs step 1 and npm install
cd web
npm run dev      # http://localhost:3000
npm run build    # creates the static site in web/dist/
```

The development server serves `../build/data` at `/data/`. The commands above use `python`; on macOS and Linux, use `python3` instead.

### Deploy (Cloudflare Pages)

The site has been live on Cloudflare Pages at [nz-job-market-intelligence.pages.dev](https://nz-job-market-intelligence.pages.dev/) since 2026-12-22. Its build settings are:

| Setting | Value |
|---|---|
| Root directory | `web` |
| Build command | `npm run build` |
| Build output directory | `dist` (relative to the root directory, so `web/dist`) |
| Environment variable | `NODE_VERSION=24` |

The build copies the committed `build/data/` directory from the repository root into `dist/data/`. Cloudflare Pages therefore needs the full repository checked out, not just `web/`. Verification date: 2026-12-25. The build was tested from a fresh clone using Node 24.18 and npm 11.16: `npm install` and `npm run build` both succeeded, and `dist/data/` matched `build/data/` byte for byte (1,108 files). The site uses hash routes (`#/browse`), so no redirect rules are needed.

## Repository structure

```text
etl/                   Python data pipeline (standard library only)
out/                   ETL outputs, mapping results and metadata
data/                  MBIE source downloads (only data/README.txt is committed)
build/data/            Generated JSON read by the site (committed, see below)
web/                   React website built with Vite
scripts/               Helper scripts, including the pre-commit secret check
scripts/experiments/   One-off investigations behind CROSSWALK_FIX_SPEC.md §4 (not part of the pipeline)
anzsco_v12_*.csv       ANZSCO v1.2 reference data
docs/                  Screenshots used above
design/                Visual references
CROSSWALK_FIX_SPEC.md  Specification for the reviewed crosswalk corrections
CLAUDE.md              Project notes and implementation decisions
```

### Why some data files are committed

The repository keeps files that would be difficult to recreate and leaves out source downloads that can be retrieved again.

- Source downloads and the Tahatū API cache are not committed. They can be downloaded again, and keeping old copies in the repository could make outdated data look current. MBIE only provides its latest release, so before each refresh I archive the previous files locally under `data/`. These earlier releases are also not committed; see `data/README.txt`.
- The reviewed occupation-to-ANZSCO mapping, its pre-review version, and the LLM prompts and responses are committed. They record decisions and outputs that may not be reproducible in exactly the same way after the source data changes.
- Temporary validation reports are not committed because they can be generated again from the input files.
- The generated JSON in `build/data/` is committed so the site can be built from a clean clone, as the hosting platform does, without Tahatū credentials. It must be regenerated and committed again whenever the data is refreshed.
- The ANZSCO v1.2 reference CSVs are committed because the project uses this fixed classification version and the mapping checks depend on those files.
- The seven processed MBIE tables and `out/metadata.json` are committed so the site can be built from the repository and the included data snapshot can be identified and checked.
- Attribution files are generated by the ingest script and committed to the repository. To change their content, edit the script rather than the generated text files.

### Licence

The code in this repository is released under the MIT Licence (see `LICENSE`). This licence applies only to the project's code, not to data from other sources included in or used by the repository. Examples include Tahatū text in `out/llm_batches/` and `build/data/`, the ANZSCO CSVs and the MBIE tables. Each source remains subject to its own terms, described under Data sources and attribution.
