import { useEffect, useMemo } from 'react';
import type { SiteData } from '../App';
import { ChangeBars, changeDir } from '../components/ChangeBars';
import { CoveragePanel } from '../components/CoveragePanel';
import { MajorTrendChart, WINDOW as TREND_WINDOW } from '../components/MajorTrendChart';
import { AXIS_MAX, fiveNumbers, nearestRank, PayByField, PayRangeRows, payValue } from '../components/PayByField';
import { payByTraining } from '../components/PayByTraining';
import { PayDisclaimer } from '../components/PayDisclaimer';
import { SectionStrip, type StripItem } from '../components/SectionStrip';
import { SecInfo } from '../components/SecInfo';
import { spaLinkClick } from '../spaLink';
import {
  flatBandNote,
  formatNZD,
  formatNZDCompact,
  formatNZDk1,
  formatSignedPct,
  loadIndustryDemand,
  loadMajorDemand,
  quarterLabel,
  useAsync,
} from '../data/api';
import { checkHeadline, industryChanges, majorChanges } from '../data/headline';
import type { MajorChange } from '../data/headline';

// "What the data shows": the analysis sections (six moved here from the home page as they
// were, 2026-12-22; 05 industry added the same day). The home page links to sections by
// #/analysis/<section id>; ids never change with the numbering.

// "a", "a and b", "a, b and c"
function joinWords(items: string[]): string {
  return items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

// "rose the most" / "fell the most", and for a highest that fell or a lowest that rose,
// "fell the least" / "rose the least": the words follow the sign of the figure.
function extremeWords(v: number, end: 'top' | 'bottom'): string {
  const up = v >= 0;
  return end === 'top' ? (up ? 'rose the most' : 'fell the least') : up ? 'rose the least' : 'fell the most';
}

export const ANALYSIS_SECTIONS = ['pay', 'training-pay', 'change', 'trends', 'industry', 'fields', 'coverage'] as const;
export type AnalysisSection = (typeof ANALYSIS_SECTIONS)[number];

// Short names for the sticky section strip, in page order (one per section id).
const STRIP: (StripItem & { id: AnalysisSection })[] = [
  { id: 'pay', label: '01 Pay by field' },
  { id: 'training-pay', label: '02 Pay × training' },
  { id: 'change', label: '03 Annual change' },
  { id: 'trends', label: '04 Four years' },
  { id: 'industry', label: '05 By industry' },
  { id: 'fields', label: '06 Fields' },
  { id: 'coverage', label: '07 Data coverage' },
];

type AnalysisPageProps = {
  site: SiteData;
  section: AnalysisSection | null;
  onNavigate: (hash: string) => void;
  onBrowseField: (fieldLabel: string) => void;
};

export function AnalysisPage({ site, section, onNavigate, onBrowseField }: AnalysisPageProps) {
  const { meta, listing } = site;
  const major = useAsync(loadMajorDemand, []);
  const industry = useAsync(loadIndustryDemand, []);
  const asOf = meta.data_as_of.fact_vacancy_index_quarterly?.quarter;
  const flatBand = meta.comparisons.demand_direction.flat_band_pct;
  const trendStart = useMemo(() => {
    if (major.status !== 'ok') return undefined;
    const s = Object.values(major.data.groups)[0].series;
    return s[Math.max(0, s.length - TREND_WINDOW)].quarter;
  }, [major]);

  // Latest-quarter annual % change per major group, ranked by that change rate
  // (never by index level: CLAUDE.md hard constraint 1).
  // Same function the home page quotes its highest / lowest group from (data/headline.ts).
  // null (nothing drawn) if a group does not end on meta's quarter; build_data.py asserts it does.
  const bars = useMemo(() => (major.status === 'ok' ? majorChanges(major.data, asOf) ?? [] : []), [major, asOf]);

  // 05: the ten MBIE industries, by the same rule. The lead quotes the highest and lowest of
  // those with a figure (build_data.py asserts at least two have one).
  const indBars = useMemo(
    () => (industry.status === 'ok' ? industryChanges(industry.data, asOf) ?? [] : []),
    [industry, asOf]
  );
  const indWithPct = indBars.filter((b) => b.pct !== null);
  const indTop = indWithPct[0];
  const indBottom = indWithPct[indWithPct.length - 1];
  const indFlat = indWithPct.filter((b) => changeDir(b.pct as number, flatBand) === 'flat').length;
  // Change since each one's own Dec 2010 level (index − 100); build_data.py asserts every
  // industry has a latest index value. What is observed only, never a reason.
  const indByBase = [...indBars]
    .filter((b): b is MajorChange & { index: number } => b.index !== null)
    .sort((a, b) => b.index - a.index);
  const baseTop = indByBase[0];
  const baseBottom = indByBase[indByBase.length - 1];
  const belowBase = indByBase.filter((b) => b.index < 100).map((b) => b.name);

  // Facts for the pay chart's sentences, computed from the data, never written in.
  const payStats = useMemo(() => {
    const withPay = listing.filter((o) => o.pay_mid_band_midpoint !== null);
    const values = withPay.map(payValue);
    const over = withPay.filter((o) => payValue(o) > AXIS_MAX).sort((a, b) => payValue(b) - payValue(a));
    return {
      n: values.length,
      median: fiveNumbers(values)?.[2] ?? null,
      over,
      noField: withPay.filter((o) => o.field === null).length,
    };
  }, [listing]);

  const training = useMemo(() => payByTraining(listing), [listing]);

  // Tahatū's own fields, used for navigation only (never joined to ANZSCO).
  const fields = useMemo(() => {
    const m = new Map<string, { code: string; name: string; occs: typeof listing }>();
    for (const o of listing) {
      if (!o.field) continue;
      const e = m.get(o.field.code) ?? { code: o.field.code, name: o.field.name, occs: [] };
      e.occs.push(o);
      m.set(o.field.code, e);
    }
    return [...m.values()].sort((a, b) => a.code.localeCompare(b.code));
  }, [listing]);
  const ungrouped = listing.filter((o) => o.field === null).length;

  // The home page quotes these from meta.headline: they must be what 01 and 02 compute here.
  // A mismatch is shown in 01 / 02 and logged with both values; it never throws.
  const check = useMemo(() => {
    const sorted = listing.filter((o) => o.pay_mid_band_midpoint !== null).map(payValue).sort((a, b) => a - b);
    return checkHeadline(
      meta,
      {
        n: payStats.n,
        median: payStats.median ?? NaN,
        p05: nearestRank(sorted, 0.05),
        p95: nearestRank(sorted, 0.95),
        inRange: sorted.filter((v) => v >= nearestRank(sorted, 0.05) && v <= nearestRank(sorted, 0.95)).length,
      },
      training
    );
  }, [meta, listing, payStats, training]);

  // Arriving from a home-page figure: scroll to its section once the charts above it are drawn
  // (the demand charts change the page height when demand/major.json arrives).
  const ready = major.status !== 'loading' && industry.status !== 'loading';
  useEffect(() => {
    if (!section || !ready) return;
    const id = requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(id);
  }, [section, ready]);

  return (
    <main className="analysis">
      <section className="bleed browse-head">
        <div className="page">
          <div className="eyebrow">Analysis</div>
          <h1 className="h1 sec__title">What the data shows</h1>
          <p className="lede" style={{ marginTop: '12px' }}>
            Pay and training across the {meta.counts.published} careers, which kinds of work are advertised more or
            less than a year ago, and how much demand data each career has.
          </p>
        </div>
      </section>

      <SectionStrip items={STRIP} />

      <div className="page home-body">
        {/* 01 PAY */}
        <section className="sec" id="pay" aria-labelledby="pay-heading">
          <div className="eyebrow">01 · Tahatū pay by field</div>
          <h2 id="pay-heading" className="h1 sec__title">
            What New Zealand careers pay
          </h2>
          <div className="sec-intro">
            <div>
              <p className="lede sec__lead" style={{ marginBottom: 0 }}>
                Across the {payStats.n} occupations with Tahatū pay, the middle one earns{' '}
                <strong>{payStats.median === null ? '—' : formatNZDk1(payStats.median)}</strong> a year.
              </p>
              {check.pay.length > 0 && (
                <p className="callout-terra" role="alert" style={{ marginTop: '12px' }}>
                  These figures could not be verified.
                </p>
              )}
              <p className="caption sec-limits">
                Each occupation at the midpoint of Tahatū's middle pay band (our calculation). NZD a year, cut at{' '}
                {formatNZDCompact(AXIS_MAX)}.
                {payStats.noField > 0 && ` ${payStats.noField} with pay have no Tahatū field and are only in the first row.`}
              </p>
            </div>
            <SecInfo
              rows={[
                { label: 'Source', value: 'Tahatū occupation pay, four points per occupation' },
                { label: 'Shown', value: `${payStats.n} occupations with Tahatū pay` },
              ]}
            />
          </div>
          <div className="pf-key" style={{ marginTop: '28px' }}>
            <p className="pf-key__marks mono">
              <span><i className="pf-key__end" aria-hidden="true" />lowest · highest</span>
              <span><i className="pf-key__box" aria-hidden="true" />25th–75th percentile</span>
              <span><i className="pf-key__med" aria-hidden="true" />median, value above</span>
              <span>▸ highest, beyond {formatNZDCompact(AXIS_MAX)}</span>
            </p>
          </div>
          <div style={{ marginTop: '16px' }}>
            <PayByField listing={listing} />
          </div>
          <p className="caption" style={{ marginTop: '14px', maxWidth: '760px' }}>
            {payStats.over.length} occupations are above {formatNZDCompact(AXIS_MAX)}:{' '}
            {payStats.over.map((o, i) => (
              <span key={o.code}>
                {i > 0 && ', '}
                {o.title_en} {formatNZDk1(payValue(o))}
              </span>
            ))}
            .
          </p>
          {/* Tahatū's pay note, once per page, verbatim: under 01's chart, after the figures it
              is about (CLAUDE.md 硬约束三 每页一次). 02 points back to it. */}
          <PayDisclaimer d={meta.pay_disclaimer} compact />
          <details className="sec-fold">
            <summary>How the bars are drawn</summary>
            <p>
              Each mark on a bar is one real occupation's value in that row (nearest-rank, nothing interpolated).
              Linear axis from $0.
            </p>
          </details>
        </section>

        {/* 02 PAY BY TRAINING TIME */}
        <section className="sec" id="training-pay" aria-labelledby="training-pay-heading">
          <div className="eyebrow">02 · Tahatū pay by training time</div>
          <h2 id="training-pay-heading" className="h1 sec__title">
            Pay and how long the training takes
          </h2>
          <div className="sec-intro">
            <div>
              <p className="lede sec__lead" style={{ marginBottom: 0 }}>
                Pay ranges overlap widely across training times
                {training.dips.length > 0 ? (
                  <>
                    , and the median does not rise at every step:{' '}
                    {training.dips.map((d, i) => (
                      <span key={d.to.key}>
                        {i > 0 && '; '}
                        occupations taking {d.to.name.toLowerCase()} have a lower median (
                        <strong>{formatNZDk1(d.to.five[2])}</strong>) than those taking {d.from.name.toLowerCase()} (
                        {formatNZDk1(d.from.five[2])})
                      </span>
                    ))}
                    .
                  </>
                ) : (
                  '. The median rises at every step.'
                )}
              </p>
              <p className="caption sec-limits">
                Same axis as 01, cut at {formatNZDCompact(AXIS_MAX)}. {training.noYears} occupations with pay have "No specific training": Tahatū
                gives no years, so they are not in the chart (no figure, not 0 years).
              </p>
            </div>
            <SecInfo
              rows={[
                { label: 'Source', value: 'Tahatū occupation pay and training time' },
                { label: 'Shown', value: `${training.drawn} occupations with pay and a training time in years` },
              ]}
            />
            {/* Tahatū's pay note is quoted once per page, in 01 (CLAUDE.md 设计系统 · 文字四类) */}
            <p className="caption sec-intro__full sec-disclaimer-ref">
              Tahatū's note on its pay figures, quoted in full in{' '}
              <a href="#/analysis/pay" className="lnk" onClick={spaLinkClick(onNavigate, '#/analysis/pay')}>
                01
              </a>
              , applies here too.
            </p>
          </div>
          <div className="pf-key" style={{ marginTop: '28px' }}>
            <p className="pf-key__marks mono">
              <span><i className="pf-key__end" aria-hidden="true" />lowest · highest</span>
              <span><i className="pf-key__box" aria-hidden="true" />25th–75th percentile</span>
              <span><i className="pf-key__med" aria-hidden="true" />median, value above</span>
              <span>▸ highest, beyond {formatNZDCompact(AXIS_MAX)}</span>
            </p>
          </div>
          {check.training.length > 0 && (
            <p className="callout-terra" role="alert" style={{ marginTop: '16px' }}>
              These figures could not be verified.
            </p>
          )}
          <div style={{ marginTop: '16px' }}>
            <PayRangeRows groups={training.bands} />
          </div>
          {training.top && training.top.sharedQuantiles.length > 1 && (
            <p className="caption" style={{ marginTop: '14px', maxWidth: '760px' }}>
              <strong>{training.top.band.name}:</strong> {training.top.band.occs.length} occupations,{' '}
              {training.top.health} of them in Health. {training.top.sharers.length} occupations
              {training.top.sharersHealth === training.top.sharers.length ? ', all in Health,' : ''} share one middle-band
              midpoint, {formatNZD(training.top.sharedValue)}, so this row's{' '}
              {joinWords([...training.top.sharedQuantiles])} are the same value.
            </p>
          )}
          <details className="sec-fold">
            <summary>How the rows and figures are made</summary>
            {training.top && training.top.sharedQuantiles.length > 1 && (
              <p>
                The {training.top.sharers.length} occupations sharing {formatNZD(training.top.sharedValue)} in the{' '}
                {training.top.band.name} row include{' '}
                {joinWords(training.top.sharers.slice(0, 3).map((o) => o.title_en))}.
              </p>
            )}
            <p>
              Rows group occupations by the upper end of Tahatū's training time ("0–2 years" counts as 2); the last row,
              Over 5 years, has upper ends of 6 to 15 years. Each mark is
              one real occupation's value in that row (nearest-rank, nothing interpolated).
            </p>
            {training.overlapped.length > 0 && (
              <p>
                Overlap: the 75th percentile of the {training.first.short} row ({formatNZDk1(training.first.five[3])}) is
                above the 25th percentile of the{' '}
                {joinWords(training.overlapped.map((b, i, all) => (i < all.length - 1 ? `${b.key}-` : b.short)))} rows.
              </p>
            )}
            <p>
              Rank correlation between training time and pay across the {training.drawn} occupations:{' '}
              <span className="num">{training.rho.toFixed(2)}</span> (Spearman, tied values share their average rank; 1
              would mean pay always rises with training time, 0 no relation).
            </p>
          </details>
        </section>

        {/* 03 ANNUAL CHANGE, BARS */}
        <section className="sec" id="change" aria-labelledby="change-heading">
          <div className="eyebrow">03 · MBIE Jobs Online · annual change</div>
          <h2 id="change-heading" className="h1 sec__title">
            Which kinds of work are advertised more than a year ago
          </h2>
          <div className="sec-intro">
            <div>
              <p className="lede" style={{ marginBottom: 0 }}>
                How much more or less each of the eight ANZSCO major groups was advertised online in{' '}
                {quarterLabel(asOf)} than a year earlier.
              </p>
              <p className="caption sec-limits">
                A <strong>change rate</strong>, not job volume or market share. MBIE publishes an index for these
                groups, not a yearly change, so we calculated the change from its index.
              </p>
            </div>
            <SecInfo
              rows={[
                { label: 'Source', value: 'MBIE Jobs Online index, national, ANZSCO major groups; annual change calculated by us' },
                { label: 'Data', value: `${quarterLabel(asOf)} vs the same quarter a year earlier` },
              ]}
            >
              <p>
                <strong>—</strong> means there is no figure: it is not zero.
              </p>
              <p>{flatBandNote(meta)}</p>
            </SecInfo>
          </div>
          <div className="bar-split">
            <div className="bar-note">
              <div className="legend-inline mono">
                <span><i style={{ background: 'var(--pos)' }} />Up</span>
                <span><i style={{ background: 'var(--ink-muted)' }} />Flat (±{flatBand}%)</span>
                <span><i style={{ background: 'var(--neg)' }} />Down</span>
              </div>
            </div>
            <div>
              {major.status === 'error' && (
                <div className="callout-terra" role="alert">
                  Could not load demand/major.json: {major.error}
                </div>
              )}
              <ChangeBars rows={bars} flatBand={flatBand} label="Major group annual change in advertising" />
              <p className="caption mono" style={{ marginTop: '14px' }}>
                MBIE data to {quarterLabel(asOf)}
              </p>
            </div>
          </div>
        </section>

        {/* 04 ANNUAL CHANGE, SMALL MULTIPLES */}
        <section className="sec" id="trends" aria-labelledby="trends-heading">
          <div className="eyebrow">04 · The last four years</div>
          <h2 id="trends-heading" className="h1 sec__title">
            Eight groups, one shared scale
          </h2>
          <div className="sec-intro">
            <div>
              <p className="lede" style={{ marginBottom: 0 }}>
                How much more or less each major group was advertised online than a year earlier, quarter by quarter.
              </p>
              <p className="caption sec-limits">
                Calculated by us from MBIE's index for each group. All cells share <strong>one y axis</strong>, so they
                compare directly as growth rates, not job volume or market share.
              </p>
            </div>
            <SecInfo
              rows={[
                { label: 'Source', value: 'MBIE Jobs Online index, national, ANZSCO major groups; annual change calculated by us' },
                { label: 'Data', value: `${quarterLabel(trendStart)} to ${quarterLabel(asOf)}, ${TREND_WINDOW} quarters` },
              ]}
            >
              <p>A gap in a line is a quarter with no figure, never zero.</p>
            </SecInfo>
          </div>
          {major.status === 'ok' && <MajorTrendChart major={major.data} asOfQuarter={asOf} flatBand={flatBand} />}
        </section>

        {/* 05 ANNUAL CHANGE BY INDUSTRY, BARS (same chart and rules as 03) */}
        <section className="sec" id="industry" aria-labelledby="industry-heading">
          <div className="eyebrow">05 · MBIE Jobs Online · annual change by industry</div>
          <h2 id="industry-heading" className="h1 sec__title">
            The same question, by industry
          </h2>
          <div className="sec-intro">
            <div>
              <p className="lede" style={{ marginBottom: 0 }}>
                {indTop && indBottom && indTop !== indBottom ? (
                  <>
                    In {quarterLabel(asOf)}, online job ads in <strong>{indTop.name}</strong>{' '}
                    {extremeWords(indTop.pct as number, 'top')} on a year earlier (
                    <span className="num">{formatSignedPct(indTop.pct as number)}</span>) and those in{' '}
                    <strong>{indBottom.name}</strong> {extremeWords(indBottom.pct as number, 'bottom')} (
                    <span className="num">{formatSignedPct(indBottom.pct as number)}</span>). {indFlat} of the{' '}
                    {indWithPct.length} industries are within the flat band.
                    {baseTop && baseBottom && baseTop !== baseBottom && (
                      // One industry below its Dec 2010 level: it is the lowest, so it is named
                      // once, in that sentence. Otherwise the highest / lowest pair, then which
                      // (if any) are below.
                      belowBase.length === 1 ? (
                        <>
                          {' '}Since Dec 2010, <strong>{baseTop.name}</strong> {extremeWords(baseTop.index - 100, 'top')} (
                          <span className="num">{formatSignedPct(baseTop.index - 100)}</span>).{' '}
                          <strong>{baseBottom.name}</strong> is the only industry below its Dec 2010 level (
                          <span className="num">{formatSignedPct(baseBottom.index - 100)}</span>),{' '}
                          <span className="num">{(baseTop.index - baseBottom.index).toFixed(1)}</span> percentage points
                          below {baseTop.name}.
                        </>
                      ) : (
                        <>
                          {' '}Since Dec 2010, <strong>{baseTop.name}</strong> {extremeWords(baseTop.index - 100, 'top')} (
                          <span className="num">{formatSignedPct(baseTop.index - 100)}</span>) and{' '}
                          <strong>{baseBottom.name}</strong> {extremeWords(baseBottom.index - 100, 'bottom')} (
                          <span className="num">{formatSignedPct(baseBottom.index - 100)}</span>),{' '}
                          <span className="num">{(baseTop.index - baseBottom.index).toFixed(1)}</span> percentage points
                          apart.{' '}
                          {belowBase.length === 0
                            ? 'None is below its Dec 2010 level.'
                            : `${joinWords(belowBase)} are below their Dec 2010 levels.`}
                        </>
                      )
                    )}
                  </>
                ) : (
                  <>How much more or less each of MBIE's industries was advertised online than a year earlier.</>
                )}
              </p>
              <p className="caption sec-limits">
                Calculated by us from MBIE's index: MBIE publishes only an index for these series. A{' '}
                <strong>change rate</strong>, not a count of job ads, so it does not compare the size of industries.
                The ±{flatBand}% flat band is our choice; MBIE defines none. Change since Dec 2010 is each
                industry against its own Dec 2010 level, not a comparison of size between industries.
              </p>
            </div>
            <SecInfo
              rows={[
                { label: 'Source', value: 'MBIE Jobs Online index, national, by industry; annual change calculated by us' },
                { label: 'Data', value: `${quarterLabel(asOf)} vs the same quarter a year earlier` },
              ]}
            >
              <p>
                Industries are a separate breakdown in MBIE's data, not the ANZSCO groups in 03.
              </p>
            </SecInfo>
          </div>
          <div className="bar-split">
            <div className="bar-note">
              <div className="legend-inline mono">
                <span><i style={{ background: 'var(--pos)' }} />Up</span>
                <span><i style={{ background: 'var(--ink-muted)' }} />Flat (±{flatBand}%)</span>
                <span><i style={{ background: 'var(--neg)' }} />Down</span>
              </div>
            </div>
            <div>
              {industry.status === 'error' && (
                <div className="callout-terra" role="alert">
                  Could not load demand/industry.json: {industry.error}
                </div>
              )}
              <ChangeBars rows={indBars} flatBand={flatBand} label="Industry annual change in advertising" sinceBase />
              <p className="caption mono" style={{ marginTop: '14px' }}>
                MBIE data to {quarterLabel(asOf)}
              </p>
            </div>
          </div>
        </section>

        {/* 06 FIELDS */}
        <section className="sec" id="fields" aria-labelledby="fields-heading">
          <div className="eyebrow">06 · {fields.length} Tahatū fields</div>
          <h2 id="fields-heading" className="h1 sec__title">
            Browse by field
          </h2>
          <div className="sec-intro">
            <p className="lede">
              Careers grouped by Tahatū field, each under its one main field
              {ungrouped > 0 ? `; ${ungrouped} have no field in Tahatū and are listed under Browse all` : ''}.
            </p>
            <SecInfo
              rows={[
                { label: 'Source', value: 'Tahatū occupation groups (the main group of each occupation)' },
                { label: 'Data', value: `${meta.counts.published} published careers, ${fields.length} fields` },
              ]}
            >
              <p>Fields are for browsing only. They are not ANZSCO groups and are never used to join MBIE demand data.</p>
            </SecInfo>
          </div>
          <div className="dom-grid">
            {fields.map((f) => (
              <article key={f.code} className="dom">
                <h3 className="dt">{f.name}</h3>
                <span className="dom-n mono">{f.occs.length} occupations</span>
                <ul className="dom-links">
                  {f.occs
                    .filter((o) => o.has_description)
                    .slice(0, 5)
                    .map((o) => (
                      <li key={o.code}>
                        <a
                          href={`#/occupation/${o.code}`}
                          className="dom-occ"
                          onClick={spaLinkClick(onNavigate, `#/occupation/${o.code}`)}
                        >
                          {o.title_en}
                        </a>
                      </li>
                    ))}
                </ul>
                <button type="button" className="lnk dom-all" onClick={() => onBrowseField(f.name)}>
                  All {f.occs.length} in Browse →
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="band-fog bleed">
        <div className="page">
          {/* 07 COVERAGE */}
          <section className="sec sec--last" id="coverage" aria-labelledby="coverage-heading">
            <div className="eyebrow">07 · Data coverage</div>
            <h2 id="coverage-heading" className="h1 sec__title">
              What demand data each occupation has
            </h2>
            <div className="sec-intro">
              <div>
                <p className="lede" style={{ marginBottom: 0 }}>
                  Not every career here has job-ad figures of its own. MBIE publishes job-ad series for ANZSCO groups,
                  not for Tahatū's occupations, and not for every group in every quarter.
                </p>
                <p className="caption sec-limits">
                  Which ANZSCO group each of the {meta.counts.published} occupations belongs to is this site's mapping,
                  not an official concordance.
                </p>
              </div>
              <SecInfo
                rows={[
                  { label: 'Source', value: "MBIE Jobs Online detailed occupations; this site's Tahatū to ANZSCO mapping" },
                  { label: 'Data', value: `MBIE to ${quarterLabel(meta.data_as_of.fact_occupation_annual_change?.quarter)}` },
                ]}
              >
                <p>
                  MBIE's published material does not say why a group has no figure in a quarter. No figure is not zero
                  demand.
                </p>
              </SecInfo>
            </div>
            <CoveragePanel meta={meta} />
          </section>
        </div>
      </div>
    </main>
  );
}
