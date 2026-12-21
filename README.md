# NZ Job Market Intelligence

**Live site: [nz-job-market-intelligence.pages.dev](https://nz-job-market-intelligence.pages.dev/)**

Explore 853 New Zealand occupations in one place. Search for an occupation to see what the work involves, how people enter the field, the available pay guidance, and how online job advertising for its occupation group has changed over time.

This is a static portfolio project built from public data. It is not an official labour-market service and is not affiliated with, approved by, or endorsed by TEC, USDOL/ETA, ABS, Stats NZ or MBIE.

![Home page showing the ANZSCO major-group job-ad index lines behind the occupation search](docs/home.png)

## What the site covers

Each occupation page brings together four kinds of information:

- **The work:** occupation descriptions and work activities.
- **Getting started:** entry requirements and training information.
- **Pay:** Tahatū's published pay range, where available.
- **Job-ad trends:** changes in online job advertising for the related ANZSCO group.

The site covers 853 occupations. Pay information is available for 836 of them.

## What I built

This site brings together four questions about a New Zealand occupation: what the work involves, how to enter the field, what the pay looks like, and how online job advertising has changed.

The information already exists in public sources, but it is spread across different datasets that do not use the same occupation codes. Bringing it together required more than collecting the data. It meant working out how the sources could be linked, what their figures actually represent, and where the limits are.

- **Tahatū does not publish ANZSCO codes, while MBIE organises job-advertising data by ANZSCO.** The project builds a crosswalk between the two sources and checks the suggested matches against the ABS title index. Each of the 853 occupation pages shows how its mapping was established, so model-inferred matches are distinguishable from manually reviewed or index-verified ones.

- **MBIE publishes an index, not a count of job advertisements.** Each series is indexed to 100 at its own December 2010 level, so the data cannot support comparisons of market size, vacancy counts or rankings of the biggest occupations. The site does not present those comparisons.

- **MBIE publishes annual percentage changes, but no index series, for the 250 detailed occupation groups.** I tested whether these figures could be used to build a trend chart, but dropped the approach. Chaining annual changes into a synthetic index would have produced a curve that looks like published data but is not an index MBIE provides.

- **The language model's confidence labels are not displayed.** Some mappings changed during review, including mappings the model had rated as high confidence. Since the reviewed cases were not a random sample, the labels cannot be treated as a measure of accuracy. The site shows the mapping method and review status instead.

- **Missing MBIE figures are not filled in.** The site does not replace missing values with zero, interpolate between them or invent a reason for the gaps. Depending on the available data, an occupation's trend either ends at its last reported value or uses the broader ANZSCO major-group trend, with that change made clear on the page.

Development notes in `CLAUDE.md` record issues found during the project and how they were investigated and corrected.

AI coding tools assisted with implementation. I made the decisions about how to combine the sources, how to check the results, and which analyses the available data could and could not support.

## Data limitations

The site is intended to help explore occupation information and job-advertising trends. It cannot tell you how many vacancies exist or predict whether an individual will get a job.

- **The job-advertising figures are indexes, not job counts.** MBIE's `AVI_SUM` series are each indexed to 100 in their own December 2010 quarter. A value of 150 means that series is 50% above its own December 2010 level. It does not mean that it has more advertisements than a different series at 120. The data does not provide vacancy counts, market shares or a size ranking, and the site does not present it as doing so.
- **Four-digit occupation groups have annual percentage change, not an index.** These groups can be compared by rate of change only.
- **The site shows two kinds of annual change, because of what MBIE publishes.** For the 250 four-digit occupation groups, MBIE publishes an annual percentage change and no index, so the site shows MBIE's own figure; there is no index from which to calculate it any other way. For the eight ANZSCO major groups, MBIE publishes an index and no annual change, so the project calculates the change itself, comparing each quarter's index with the same quarter a year earlier. Having both is a consequence of what MBIE releases, not a choice between methods. MBIE's published figures appear in the Browse table's annual-change column and in an occupation's own demand chart. The project's calculated figures appear in the home page's major-group bars and small multiples, the major-group comparison line on occupation pages, and the chart and headline figure for occupations whose own group has no usable MBIE series. Each of these places says which kind it shows.
- **The MBIE series have gaps.** Across 250 groups and 60 quarters (2011Q4 to 2026Q3), 78% of group-quarter combinations have a published figure. The number of groups with a figure varies over time: 150 in the first quarter, 195 in the latest quarter, and between 150 and 237 across the full period. By our count, 99 occupations on the site belong to a group with no figure in any of the last eight quarters; across the full period, a group has had figures again after eight or more consecutive quarters without one on 10 occasions, three of them for group 7122.
- **The reason for missing figures is unknown.** The project found no explanation in MBIE's published material. Missing values are shown as gaps, not as zero or as evidence of low demand. If an occupation's own group has no figure in the latest quarter but has at least five earlier quarters, its line ends at its last available figure. Otherwise, the site shows the major-group trend and labels it.
- **The flat-trend band is a project definition.** The site treats annual changes between -5% and +5% as flat. MBIE does not define this band.
- **Pay figures are estimates from Tahatū.** 836 of the 853 occupations have a Tahatū pay range, shown as four annual pay points. Tahatū's note appears alongside the pay information on the site:

  > Tahatū provides pay information as a guide for people thinking about entering or training for a job. It is an estimate only. Our pay information should not be used by employers or contractors to set pay rates or to use in pay negotiations or visa applications. Pay decisions depend on skills, experience, qualifications and what employers can pay.
  >
  > — Tahatū, https://tahatu.govt.nz/our-data (Pay data), checked 2026-12-16

- **The MBIE data is a snapshot.** The data currently included in the site runs to 2026Q3 for quarterly figures and 2026-11 for monthly figures, the latest MBIE had published when it was refreshed on 2026-12-21. MBIE releases new data monthly and quarterly; the site is refreshed by hand, so it falls behind until the next refresh.

## How the data is processed

The project uses Python's standard library for the data pipeline. Each stage writes files for the next stage to use.

| Stage | Main scripts | Result |
|---|---|---|
| 1. Import Tahatū data | `etl/ingest_tahatu.py` | API cache, four occupation tables and attribution files |
| 2. Prepare ANZSCO reference data | `etl/verify_anzsco_occupations.py`, `etl/build_anzsco_index.py` | Checks for 1,032 six-digit occupations and a title index with 3,208 entries |
| 3. Match Tahatū occupations to ANZSCO | `etl/crosswalk_llm.py`, `etl/build_crosswalk_index_match.py`, `etl/apply_crosswalk_fixes.py`, `etl/apply_index_fixes.py` | One mapping row per Tahatū occupation, with its method and review status |
| 4. Process MBIE data | `etl/etl_jobs_online.py` | Seven long-format tables and `out/metadata.json` |
| 5. Build site data | `etl/build_data.py` | Static JSON files in `build/data/`; validation runs before files are written |
| 6. Build the website | `web/` | React and Vite static site; no server or API calls at runtime |

The MBIE quarterly index contains 286 series across 64 quarters (18,304 rows). The site reads the generated static files and does not call the Tahatū API at runtime. The project ingests Tahatū data once and serves processed files. This follows the project's interpretation of clause 3(c) of the TEC API agreement, which it understands to restrict passing on the API and its content.

## Matching occupations to ANZSCO

Tahatū does not publish ANZSCO codes, while MBIE's job-advertising data is organised by ANZSCO. The project therefore creates its own crosswalk between the two sources. This is a project-generated mapping, not an official concordance.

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

The model also returned a high, medium or low confidence label for each mapping. During review, 24 mappings changed group. Set against how often the model used each label across all 854 mapping rows:

| Model's label | Rows with that label | Changed in review | Share changed |
|---|---:|---:|---:|
| High | 481 | 5 | 1.0% |
| Medium | 243 | 7 | 2.9% |
| Low | 130 | 12 | 9.2% |

A low-confidence mapping was about nine times as likely as a high-confidence one to be changed, so the label is not meaningless. These shares are not error rates, though. Only mappings that could be checked against an ABS title match were reviewed; how many of the other mappings are wrong is unknown, and no random sample has been checked.

The label is not shown on the site, for three reasons: errors were found at every level, including high; it has never been checked against a random sample; and the site shows how each match was made, which is a fact about the mapping, rather than the model's own report of how sure it was.

The model-inferred-only group has no measured error rate. Its mappings should be treated as unverified.

## Data sources and attribution

| Source | Used for | Licence |
|---|---|---|
| Tahatū Career Navigator, Tertiary Education Commission (TEC) | Occupation descriptions, work activities, entry requirements, training time and pay ranges | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| MBIE Jobs Online | Online job-advertisement index and annual percentage change | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), our reading (see below) |
| ANZSCO Version 1.2, ABS / Stats NZ | Occupation classification and title index used to check occupation mappings | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), our reading (see below) |
| O*NET, USDOL/ETA, via Tahatū | Work-activity information included in Tahatū records | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Stats NZ Census, IDI and Inland Revenue data, via Tahatū | Underlying sources for Tahatū's pay information | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Every notice below names the source, gives the copyright line where the source states one (the wordings TEC and O*NET prescribe carry none), names the licence and links to it.

### Tahatū attribution

The following wording is reproduced as required by the TEC API agreement:

> This data is sourced from the Tertiary Education Commission through the Tahatū Career Navigator website (www.tahatu.govt.nz) and used under the CC BY 4.0 licence. All or some of the information has been modified by NZ Job Market Intelligence. TEC has not approved, endorsed or tested these modifications. TEC will not be held accountable for any errors within this data.

**Changes made by this project**

> Modifications made in this project: Tahatū content has been restructured into tables and lists, and only some of its fields are used. The occupation text and pay figures shown here are Tahatū's own, not rewritten. Separately, to suggest an ANZSCO code for each occupation, a large language model (LLM) was given the occupation's title and description in full, its alternative titles cut to at most 160 characters, and the first eight of its work activities, each cut to at most 90 characters; any further work activities were left out. The LLM was used only for this mapping to ANZSCO codes and wrote none of the occupation text shown.
>
> Licence: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/

### Other source notices

The following notices are also displayed by the site.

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

The attribution text is generated by `write_attribution()` in `etl/ingest_tahatu.py`. The site displays `out/attribution_public.txt`.

### Licence terms for ANZSCO and MBIE data

Neither the ANZSCO files nor the MBIE downloads carry a licence notice of their own, so the project relies on each publisher's website-wide copyright terms. What follows is the project's reading of those pages (checked 2026-12-21), not a statement by ABS, Stats NZ or MBIE.

**ANZSCO.** ANZSCO is published jointly by ABS and Stats NZ, and every sheet of the downloaded title index carries two ownership lines, `© Commonwealth of Australia 2013` and `© Crown Copyright New Zealand 2013`. We read these as each owner holding its share, so we checked both owners' terms:

- [ABS copyright page](https://www.abs.gov.au/website-privacy-copyright-and-disclaimer): "All material presented on this website is provided under a Creative Commons Attribution 4.0 International licence", with listed exceptions. The only exception that names a classification is "Occupation Standard Classification for Australia (OSCA) branding and artwork", which covers OSCA's branding, not ANZSCO's content. The archived ANZSCO 1.2 page links to this page as "Creative commons".
- The same ABS page also says "Where no indication of licensing is provided within the product, full copyright terms will apply." That sentence closes a paragraph about customised data reports ABS prepares for individual clients, and we read it as not applying to files offered for public download.
- [Stats NZ copyright page](https://www.stats.govt.nz/about-us/copyright): "Unless otherwise specified, content we produce is licensed under the Creative Commons Attribution 4.0 International licence", except "photos, graphics, or logos, or anything with a specific copyright statement". We read the file's `© Crown Copyright New Zealand 2013` line as a notice of ownership, not a specific copyright statement of that kind, because the same page says "All material Stats NZ produces is protected by Crown copyright" and then licenses it.

On that reading, the ANZSCO content is used under CC BY 4.0. The attribution above uses the statement Stats NZ prescribes for content that is adapted or included in a collection; the project's CSVs restructure the ABS files and combine them with other sources.

**MBIE.** The [MBIE copyright page](https://www.mbie.govt.nz/copyright) says: "Unless indicated otherwise for specific items or collections of content (either below or within specific items or collections), this copyright material is licensed for re-use under a Creative Commons Attribution 4.0 International Licence." The Jobs Online page has no licence statement of its own; its footer shows only "Crown copyright © 2026". We read the Jobs Online data as covered by the site-wide CC BY 4.0 licence. The page prescribes no attribution wording (it asks only that you "attribute it to the Ministry of Business, Innovation and Employment and abide by other licence terms"), so the MBIE notice above uses the general CC BY elements: source, copyright line, licence, link, and the changes made.

## Run locally

To look at the site, open the [live site](https://nz-job-market-intelligence.pages.dev/); there is nothing to install. The steps below are for changing the code or re-running the data pipeline.

**The website builds and runs from a fresh clone; re-running the data ingestion needs Tahatū API credentials, which come from TEC.** The site's JSON (`build/data/`) is committed, so step 4 works without credentials: skip `etl/build_data.py` and go straight to `cd web`. Rebuilding that JSON needs four Tahatū tables that are not in the repository, and the only way to produce them is to fetch the data from the Tahatū API with a client ID and key (step 1). Without credentials you can still run the MBIE ETL (step 2) and rebuild the ANZSCO title index (step 3).

### 1. Import Tahatū data

Copy `.env.example` to `.env` and add `TAHATU_API_KEY` and `TAHATU_CLIENT_ID`, or set these variables in your shell. Do not commit your credentials.

```bash
python -I etl/ingest_tahatu.py out
```

### 2. Refresh MBIE data (optional)

This step is only needed when updating the data period. The seven processed MBIE tables are already included in `out/`.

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
python -I etl/build_data.py   # only after changing the data; needs step 1
cd web
npm install
npm run dev      # http://localhost:3000
npm run build    # creates the static site in web/dist/
```

The development server serves `../build/data` at `/data/`. On Windows, use `python` if `python3` opens the Microsoft Store.

### Deploy (Cloudflare Pages)

The site is deployed on Cloudflare Pages at [nz-job-market-intelligence.pages.dev](https://nz-job-market-intelligence.pages.dev/), live since 2026-12-22. Build settings:

| Setting | Value |
|---|---|
| Root directory | `web` |
| Build command | `npm run build` |
| Build output directory | `dist` (relative to the root directory, so `web/dist`) |
| Environment variable | `NODE_VERSION=24` |

The build copies the committed `build/data/` from the repository root into `dist/data/`, so it needs the whole repository checked out, not only `web/`. Verified 2026-12-22 from a fresh clone with Node 24.18 / npm 11.16: `npm install` and `npm run build` succeed, and `dist/data/` matches `build/data/` byte for byte (1,106 files). The site uses hash routes (`#/browse`), so no redirect rules are needed.

## Repository structure

```text
etl/                 Python data pipeline (standard library only)
out/                 ETL outputs, mapping results and metadata
data/                MBIE source downloads (only data/README.txt is committed)
build/data/          Generated JSON read by the site (committed, see below)
web/                 React website built with Vite
anzsco_v12_*.csv     ANZSCO v1.2 reference data
docs/home.png        Screenshot used above
design/              Visual references
CLAUDE.md            Project notes and implementation decisions
```

### Why some data files are committed

The repository keeps files that are difficult to recreate and avoids committing source downloads that can be fetched again.

- Source downloads and the Tahatū API cache are not committed. They can be retrieved again, and keeping old copies in the repository could make outdated data look current. The exception is earlier MBIE releases: MBIE offers only the latest one, so before each refresh the previous files are archived locally under `data/` (still not committed; see `data/README.txt`).
- The reviewed occupation-to-ANZSCO mapping, its pre-review version, and the LLM prompts and responses are committed because they record work that cannot be reproduced exactly after the source data changes.
- Temporary validation reports are not committed; they can be rebuilt from the inputs.
- The site's JSON in `build/data/` is committed, although it is generated, so the site can be built from a clean clone (as the hosting platform does) without Tahatū credentials. The cost is that it must be rebuilt and committed again with every data refresh.
- The ANZSCO v1.2 reference CSVs are committed because the classification is fixed to that version and the mapping checks depend on it.
- The seven processed MBIE tables and `out/metadata.json` are committed so the site can be built from the repository and the data snapshot can be identified and checked.
- Attribution files are generated by the ingest script and committed. Make changes in the script rather than editing the generated text directly.

### Licence

The code in this repository is released under the MIT Licence (see `LICENSE`). That licence covers this project's code only. It does not cover the data from other sources that the repository includes or uses (for example Tahatū text in `out/llm_batches/` and `build/data/`, the ANZSCO CSVs and the MBIE tables): each source keeps its own terms, listed under Data sources and attribution.
