import { useEffect, useMemo } from 'react';
import type { SiteData } from '../App';
import { ChangeBars, changeDir } from '../components/ChangeBars';
import { CoveragePanel } from '../components/CoveragePanel';
import { LinkedGroups } from '../components/LinkedGroups';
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
  loadSkillDemand,
  quarterLabel,
  useAsync,
} from '../data/api';
import {
  checkHeadline,
  industryChanges,
  majorChanges,
  nationalComparison,
  skillChanges,
  type NationalComparison,
} from '../data/headline';
import type { MajorChange } from '../data/headline';

// "What the data shows": the analysis sections (moved here from the home page as they
// were, 2026-12-22; 05 industry added the same day; 03–04 merged and 06 fields removed
// 2026-12-23; 06 skill level added 2026-12-25, so coverage is now 07). The home page links to sections by
// #/analysis/<section id>; ids never change with the numbering.

// "a", "a and b", "a, b and c"
function joinWords(items: string[]): string {
  return items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

// "rose the most" / "fell the most", and for a highest that fell or a lowest that rose,
// "fell the least" / "rose the least": the words follow the sign of the figure.
// band (annual change only): a direction verb only for a value outside the ±flat band. Inside
// it the bars show → flat, so "rose" / "fell" would contradict them; the words then say the
// position instead, "was / were highest" / "lowest". Change since Dec 2010 has no flat band,
// so those calls pass no band. Used by 05 and 06, whose rows all carry arrows (CLAUDE.md:
// 方向动词不得与画面上同一个数字的方向标记相矛盾).
function extremeWords(v: number, end: 'top' | 'bottom', band?: { flatBand: number; plural: boolean }): string {
  if (band && changeDir(v, band.flatBand) === 'flat') {
    return `${band.plural ? 'were' : 'was'} ${end === 'top' ? 'highest' : 'lowest'}`;
  }
  const up = v >= 0;
  return end === 'top' ? (up ? 'rose the most' : 'fell the least') : up ? 'rose the least' : 'fell the most';
}

export const ANALYSIS_SECTIONS = ['pay', 'training-pay', 'change', 'industry', 'skill', 'coverage'] as const;
// Old section ids that still resolve: 04 (small charts) was merged into 03 on 2026-12-23,
// so links to #/analysis/trends land on the merged section. Old ids that moved off this page
// (06 fields, removed 2026-12-23: Browse's field chips do the same job) go to App.tsx's
// SECTION_MOVED instead.
export const SECTION_ALIASES: Record<string, (typeof ANALYSIS_SECTIONS)[number]> = { trends: 'change' };
export type AnalysisSection = (typeof ANALYSIS_SECTIONS)[number];

// Short names for the sticky section strip, in page order (one per section id).
const STRIP: (StripItem & { id: AnalysisSection })[] = [
  { id: 'pay', label: '01 Pay by field' },
  { id: 'training-pay', label: '02 Pay × training' },
  { id: 'change', label: '03–04 Annual change' },
  { id: 'industry', label: '05 By industry' },
  { id: 'skill', label: '06 By skill level' },
  { id: 'coverage', label: '07 Data coverage' },
];

type AnalysisPageProps = {
  site: SiteData;
  section: AnalysisSection | null;
  onNavigate: (hash: string) => void;
};

export function AnalysisPage({ site, section, onNavigate }: AnalysisPageProps) {
  const { meta, listing } = site;
  const major = useAsync(loadMajorDemand, []);
  const industry = useAsync(loadIndustryDemand, []);
  const skill = useAsync(loadSkillDemand, []);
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
  const national = useMemo(
    () => (major.status === 'ok' ? nationalComparison(major.data, bars, asOf) : null),
    [major, bars, asOf]
  );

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

  // 06: MBIE's five skill levels, by the same rule; small charts as 03–04, on their own y axis.
  // Never set beside or against the eight major groups: whether the two split the same ads is
  // not established. The lead names the highest and lowest at two time scales (since Dec 2010,
  // and this quarter on a year earlier) and nothing more: no direction across the levels, no
  // reason. build_data.py asserts every level has both figures for the latest quarter.
  const skillBars = useMemo(() => (skill.status === 'ok' ? skillChanges(skill.data, asOf) ?? [] : []), [skill, asOf]);
  const skillTrend = useMemo(
    () => (skill.status === 'ok' ? skill.data.levels.map((l) => ({ code: l.name, name: l.name, series: l.series })) : []),
    [skill]
  );
  const skillLead = useMemo(() => {
    const yoy = skillBars.filter((b): b is MajorChange & { pct: number } => b.pct !== null);
    const base = skillBars
      .filter((b): b is MajorChange & { index: number } => b.index !== null)
      .sort((a, b) => b.index - a.index);
    if (yoy.length < 2 || base.length < 2 || yoy.length !== skillBars.length) return null;
    return {
      n: skillBars.length,
      yoyTop: yoy[0],
      yoyBottom: yoy[yoy.length - 1],
      falls: yoy.filter((b) => b.pct < 0).length,
      flat: yoy.filter((b) => changeDir(b.pct, flatBand) === 'flat').length,
      baseTop: base[0],
      baseBottom: base[base.length - 1],
    };
  }, [skillBars, flatBand]);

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
  const ready = major.status !== 'loading' && industry.status !== 'loading' && skill.status !== 'loading';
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

        {/* 03–04 ANNUAL CHANGE: this quarter (bars, left) and the last four years (small charts,
            right), the same eight groups. Hover or focus links a row and its chart. */}
        <section className="sec" id="change" aria-labelledby="change-heading">
          <div className="eyebrow">03–04 · MBIE Jobs Online · annual change</div>
          <h2 id="change-heading" className="h1 sec__title">
            Eight kinds of work: this quarter and the four years before
          </h2>
          <div className="sec-intro">
            <div>
              <p className="lede" style={{ marginBottom: 0 }}>
                How much more or less each of the eight ANZSCO major groups was advertised online than a year earlier:
                in {quarterLabel(asOf)} (bars), and quarter by quarter since {quarterLabel(trendStart)} (small charts).
                {national && <> {nationalSentence(national, flatBand)}</>}
              </p>
              <p className="caption sec-limits">
                A <strong>change rate</strong>, not job volume or market share. MBIE publishes an index for these
                groups, not a yearly change, so we calculated the change from its index. The small charts share{' '}
                <strong>one y axis</strong>, so they compare directly as growth rates.
              </p>
            </div>
            <SecInfo
              rows={[
                { label: 'Source', value: 'MBIE Jobs Online index, national, ANZSCO major groups; annual change calculated by us' },
                {
                  label: 'Data',
                  value: `${quarterLabel(asOf)} vs a year earlier; ${quarterLabel(trendStart)} to ${quarterLabel(asOf)}, ${TREND_WINDOW} quarters`,
                },
              ]}
            >
              <p>
                <strong>—</strong> means there is no figure, and a gap in a line is a quarter with no figure: never
                zero.
              </p>
              <p>{flatBandNote(meta)}</p>
            </SecInfo>
          </div>
          <div className="legend-inline mono ct-legend">
            <span><i style={{ background: 'var(--pos)' }} />Up</span>
            <span><i style={{ background: 'var(--ink-muted)' }} />Flat (±{flatBand}%)</span>
            <span><i style={{ background: 'var(--neg)' }} />Down</span>
            <span><i className="ct-legend__dot" aria-hidden="true" />{quarterLabel(asOf)} in the small charts</span>
          </div>
          {major.status === 'error' && (
            <div className="callout-terra" role="alert" style={{ marginTop: '16px' }}>
              Could not load demand/major.json: {major.error}
            </div>
          )}
          <LinkedGroups className="ct">
            <div className="ct__bars">
              <h3 className="ct__label mono">{quarterLabel(asOf)} vs a year earlier</h3>
              <ChangeBars rows={bars} flatBand={flatBand} label="Major group annual change in advertising" linked />
            </div>
            <div className="ct__trends">
              <h3 className="ct__label mono">
                {quarterLabel(trendStart)} to {quarterLabel(asOf)}, one y axis
              </h3>
              {major.status === 'ok' && (
                <MajorTrendChart
                  groups={Object.entries(major.data.groups).map(([code, g]) => ({ code, name: g.name, series: g.series }))}
                  flatBand={flatBand}
                  order={bars.map((b) => b.code)}
                />
              )}
            </div>
          </LinkedGroups>
          <p className="caption mono" style={{ marginTop: '14px' }}>
            MBIE data to {quarterLabel(asOf)}
          </p>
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
                    {extremeWords(indTop.pct as number, 'top', { flatBand, plural: true })} on a year earlier (
                    <span className="num">{formatSignedPct(indTop.pct as number)}</span>) and those in{' '}
                    <strong>{indBottom.name}</strong> {extremeWords(indBottom.pct as number, 'bottom', { flatBand, plural: true })} (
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

        {/* 06 SKILL LEVEL: this quarter's change and change since Dec 2010 (bars, left), the last
            four years (small charts, right), as 03–04 and with its components. MBIE's five
            national skill levels only; never set beside the major groups in 03–04. */}
        <section className="sec" id="skill" aria-labelledby="skill-heading">
          <div className="eyebrow">06 · MBIE Jobs Online · annual change by skill level</div>
          <h2 id="skill-heading" className="h1 sec__title">
            Five skill levels: since Dec 2010 and this quarter
          </h2>
          <div className="sec-intro">
            <div>
              <p className="lede" style={{ marginBottom: 0 }}>
                {skillLead ? (
                  <>
                    Since Dec 2010, online job ads at the <strong>{skillLead.baseTop.name}</strong> level{' '}
                    {extremeWords(skillLead.baseTop.index - 100, 'top')} of the {word(skillLead.n)} (
                    <span className="num">{formatSignedPct(skillLead.baseTop.index - 100)}</span>) and those at{' '}
                    <strong>{skillLead.baseBottom.name}</strong> {extremeWords(skillLead.baseBottom.index - 100, 'bottom')} (
                    <span className="num">{formatSignedPct(skillLead.baseBottom.index - 100)}</span>). In{' '}
                    {quarterLabel(asOf)}, on a year earlier, <strong>{skillLead.yoyTop.name}</strong>{' '}
                    {extremeWords(skillLead.yoyTop.pct, 'top', { flatBand, plural: false })} (
                    <span className="num">{formatSignedPct(skillLead.yoyTop.pct)}</span>) and{' '}
                    <strong>{skillLead.yoyBottom.name}</strong>{' '}
                    {/* both in the flat band: "X was highest (…) and Y lowest (…)", the "was" said once */}
                    {changeDir(skillLead.yoyTop.pct, flatBand) === 'flat' && changeDir(skillLead.yoyBottom.pct, flatBand) === 'flat'
                      ? 'lowest'
                      : extremeWords(skillLead.yoyBottom.pct, 'bottom', { flatBand, plural: false })}{' '}
                    (<span className="num">{formatSignedPct(skillLead.yoyBottom.pct)}</span>)
                    {/* a position, true in or out of the band: the only level under zero */}
                    {skillLead.falls === 1 && skillLead.yoyBottom.pct < 0 && `, the only one of the ${word(skillLead.n)} below zero`}
                    .{' '}
                    {skillLead.flat === skillLead.n
                      ? `All ${word(skillLead.n)} are within the flat band.`
                      : skillLead.flat === 0
                        ? 'None is within the flat band.'
                        : `${cap(word(skillLead.flat))} of the ${word(skillLead.n)} ${skillLead.flat === 1 ? 'is' : 'are'} within the flat band.`}
                  </>
                ) : (
                  <>How much more or less each of MBIE's skill levels was advertised online than a year earlier.</>
                )}
              </p>
              <p className="caption sec-limits">
                A <strong>change rate</strong>, not job volume or market share. MBIE publishes an index for these
                levels, not a yearly change, so we calculated the change from its index. Change since Dec 2010 is each
                level against its own Dec 2010 level, not a comparison of size between levels. The small charts share{' '}
                <strong>one y axis</strong>, so they compare directly as growth rates.
              </p>
            </div>
            <SecInfo
              rows={[
                { label: 'Source', value: 'MBIE Jobs Online index, national, by skill level; annual change calculated by us' },
                {
                  label: 'Data',
                  value: `${quarterLabel(asOf)} vs a year earlier; ${quarterLabel(trendStart)} to ${quarterLabel(asOf)}, ${TREND_WINDOW} quarters`,
                },
              ]}
            >
              <p>
                Level names as in MBIE's data file. We have not found MBIE's definition of the levels, or whether they
                divide the same ads as the groups in 03–04, so this page does not compare the two.
              </p>
              <p>{flatBandNote(meta)}</p>
            </SecInfo>
          </div>
          <div className="legend-inline mono ct-legend">
            <span><i style={{ background: 'var(--pos)' }} />Up</span>
            <span><i style={{ background: 'var(--ink-muted)' }} />Flat (±{flatBand}%)</span>
            <span><i style={{ background: 'var(--neg)' }} />Down</span>
            <span><i className="ct-legend__dot" aria-hidden="true" />{quarterLabel(asOf)} in the small charts</span>
          </div>
          {skill.status === 'error' && (
            <div className="callout-terra" role="alert" style={{ marginTop: '16px' }}>
              Could not load demand/skill.json: {skill.error}
            </div>
          )}
          <LinkedGroups className="ct ct--short-names">
            <div className="ct__bars">
              <h3 className="ct__label mono">{quarterLabel(asOf)} vs a year earlier</h3>
              <ChangeBars rows={skillBars} flatBand={flatBand} label="Skill level annual change in advertising" sinceBase linked />
            </div>
            <div className="ct__trends">
              <h3 className="ct__label mono">
                {quarterLabel(trendStart)} to {quarterLabel(asOf)}, one y axis
              </h3>
              {skillTrend.length > 0 && (
                <MajorTrendChart groups={skillTrend} flatBand={flatBand} order={skillBars.map((b) => b.code)} />
              )}
            </div>
          </LinkedGroups>
          <p className="caption mono" style={{ marginTop: '14px' }}>
            MBIE data to {quarterLabel(asOf)}
          </p>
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

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const word = (n: number) => WORDS[n] ?? String(n);
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

// 03-04's national sentence. The direction words and the counts come from the data
// (nationalComparison); the flat band wording is the section's own (legend, flatBandNote).
// No line is drawn for it: inside the band it would be a line within the band.
function nationalSentence(n: NationalComparison, flatBand: number): string {
  const moved = n.pct > 0 ? `rose ${n.pct.toFixed(1)}%` : n.pct < 0 ? `fell ${Math.abs(n.pct).toFixed(1)}%` : 'were unchanged';
  const dir = changeDir(n.pct, flatBand);
  const band = dir === 'flat' ? 'within the flat band' : dir === 'up' ? 'above the flat band' : 'below the flat band';
  const first =
    `Across all occupations, job ads ${moved}, ${band} ` +
    `(MBIE's own all-jobs index, not a sum of the ${word(n.groups)} groups).`;
  const parts = (
    [
      [n.above, 'above that'],
      [n.below, 'below'],
      [n.equal, 'the same'],
    ] as const
  ).filter(([c]) => c > 0);
  let second: string;
  if (parts.length === 1) {
    second = `All ${word(n.groups)} groups were ${parts[0][1] === 'below' ? 'below that' : parts[0][1]}.`;
  } else {
    const [[c0, p0], ...rest] = parts;
    const tail = rest.map(([c, p]) => `${word(c)} ${p}`);
    const joined = tail.length === 2 ? `${tail[0]} and ${tail[1]}` : tail[0];
    second = `${cap(word(c0))} of the ${word(n.groups)} groups ${c0 === 1 ? 'was' : 'were'} ${p0 === 'below' ? 'below that' : p0}, ${joined}.`;
  }
  return `${first} ${second}`;
}
