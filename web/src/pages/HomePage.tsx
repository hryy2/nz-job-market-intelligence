import { useMemo } from 'react';
import type { SiteData } from '../App';
import { CoveragePanel } from '../components/CoveragePanel';
import { HeroLines, HERO_COLOUR, heroSeries } from '../components/HeroLines';
import { HomeSearch } from '../components/HomeSearch';
import { MajorTrendChart, WINDOW as TREND_WINDOW } from '../components/MajorTrendChart';
import { AXIS_MAX, fiveNumbers, PayByField, PayRangeRows, payValue } from '../components/PayByField';
import { payByTraining } from '../components/PayByTraining';
import { PayDisclaimer } from '../components/PayDisclaimer';
import { SecInfo } from '../components/SecInfo';
import { spaLinkClick } from '../spaLink';
import {
  flatBandNote,
  formatIndex,
  formatNZD,
  formatNZDCompact,
  formatNZDk1,
  formatSignedPct,
  loadMajorDemand,
  quarterLabel,
  useAsync,
} from '../data/api';

// "a", "a and b", "a, b and c"
function joinWords(items: string[]): string {
  return items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

type HomePageProps = {
  site: SiteData;
  onNavigate: (hash: string) => void;
  onBrowseField: (fieldLabel: string) => void;
};

export function HomePage({ site, onNavigate, onBrowseField }: HomePageProps) {
  const { meta, listing } = site;
  const major = useAsync(loadMajorDemand, []);
  const asOf = meta.data_as_of.fact_vacancy_index_quarterly?.quarter;
  const flatBand = meta.comparisons.demand_direction.flat_band_pct;
  const trendStart = useMemo(() => {
    if (major.status !== 'ok') return undefined;
    const s = Object.values(major.data.groups)[0].series;
    return s[Math.max(0, s.length - TREND_WINDOW)].quarter;
  }, [major]);
  const hero = useMemo(() => (major.status === 'ok' ? heroSeries(major.data) : null), [major]);

  // Latest-quarter annual % change per major group, ranked by that change rate
  // (never by index level: CLAUDE.md hard constraint 1).
  const bars = useMemo(() => {
    if (major.status !== 'ok') return [];
    return Object.entries(major.data.groups)
      .map(([code, g]) => {
        const last = g.series[g.series.length - 1];
        return { code, name: g.name, pct: last.yoy_pct, quarter: last.quarter };
      })
      .sort((a, b) => (b.pct ?? -Infinity) - (a.pct ?? -Infinity));
  }, [major]);
  const vals = bars.map((b) => b.pct).filter((v): v is number => v !== null);
  // the zero line sits where the data puts it; the ±band is always inside the track
  const negMax = Math.max(flatBand, ...vals.map((v) => -v));
  const posMax = Math.max(flatBand, ...vals);
  const span = negMax + posMax;
  const pctX = (v: number) => ((v + negMax) / span) * 100;

  // Facts for the pay chart's sentences, computed from the data, never written in.
  const payStats = useMemo(() => {
    const withPay = listing.filter((o) => o.pay_mid_band_midpoint !== null);
    const values = withPay.map(payValue);
    const over = withPay.filter((o) => payValue(o) > AXIS_MAX).sort((a, b) => payValue(b) - payValue(a));
    return {
      n: values.length,
      median: fiveNumbers(values)[2],
      over,
      noPay: listing.length - values.length,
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

  return (
    <main>
      <section className="hero bleed" aria-labelledby="home-heading">
        {major.status === 'ok' && <HeroLines major={major.data} />}
        <div className="hero__inner">
          <div className="hero__eyebrow mono">NZ Job Market Intelligence · MBIE data to {quarterLabel(asOf)}</div>
          <h1 id="home-heading" className="hero__title">
            {meta.counts.published} careers in Aotearoa, one at a time.
          </h1>
          <p className="hero__sub">
            What the work is, what it pays, how to get in, and whether job advertising for it is rising or
            falling. Built on New Zealand government data.
          </p>
          <HomeSearch listing={listing} onNavigate={onNavigate} />
        </div>
        {major.status === 'ok' && hero && (
          <p className="hero__caption page mono">
            <span>
              Lines: MBIE online job-ad index for the eight ANZSCO major groups, national, every quarter from
              Dec 2010 (= 100) to {quarterLabel(asOf)}, linear axis from 0. Height is change since Dec 2010, not the
              number of ads.
            </span>
            <span className="hero__key">
              {hero.filter((s) => s.rank === 'high').map((s) => (
                <span key={s.code}>
                  <i style={{ background: HERO_COLOUR.high }} />
                  Highest in {quarterLabel(asOf)}: {s.name} {s.latest === null ? '' : formatIndex(s.latest)}
                </span>
              ))}
              {hero.filter((s) => s.rank === 'low').map((s) => (
                <span key={s.code}>
                  <i style={{ background: HERO_COLOUR.low }} />
                  Lowest: {s.name} {s.latest === null ? '' : formatIndex(s.latest)}
                </span>
              ))}
              <span>
                <i style={{ background: HERO_COLOUR.other }} />
                The other six
              </span>
            </span>
          </p>
        )}
      </section>

      <div className="meta-band">
        <div className="page meta-band__inner mono">
          <span>
            <strong>Job ads</strong> MBIE Jobs Online, data to {quarterLabel(asOf)}
          </span>
          <span>
            <strong>Careers</strong> {meta.counts.published} of {meta.counts.records} Tahatū records
          </span>
          <span>
            <strong>Pay</strong> Tahatū, {payStats.n} occupations
          </span>
          <a href="#/browse" className="meta-band__link" onClick={spaLinkClick(onNavigate, '#/browse')}>
            Browse all {meta.counts.published} →
          </a>
        </div>
      </div>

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
                <strong>{formatNZDk1(payStats.median)}</strong> a year. Each bar shows how widely pay spreads
                within one Tahatū field.
              </p>
              <p className="caption" style={{ marginTop: '12px' }}>
                One bar per Tahatū field. Each occupation counts once, at the midpoint of Tahatū's middle pay band
                (our calculation).
              </p>
              <p className="caption" style={{ marginTop: '8px' }}>
                Each mark on a bar is one real occupation's value in that row (nearest-rank, nothing interpolated).
                NZD a year, linear axis from $0, cut at {formatNZDCompact(AXIS_MAX)}. Hover, tap or tab to a row for its
                exact five numbers.
              </p>
              <p className="caption" style={{ marginTop: '8px' }}>
                {payStats.noPay} occupations have no Tahatū pay and are not in the chart; that is no figure, not $0.
                {payStats.noField > 0 && ` ${payStats.noField} with pay have no Tahatū field and are only in the first row.`}
              </p>
            </div>
            <SecInfo
              rows={[
                { label: 'Source', value: 'Tahatū occupation pay, four points per occupation, NZD a year' },
                { label: 'Shown', value: `${payStats.n} occupations; per occupation, the midpoint of the middle band (our calculation)` },
              ]}
            >
              <PayDisclaimer d={meta.pay_disclaimer} compact />
            </SecInfo>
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
            ; a row's highest beyond the cut is pinned at the axis end (▸) with its name.
          </p>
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
              <p className="caption" style={{ marginTop: '12px' }}>
                One bar per training time, grouped by the upper end of Tahatū's training time for the occupation
                ("0–2 years" counts as 2). Each occupation counts once, at the midpoint of Tahatū's middle pay band (our
                calculation). Each mark is one real occupation's value in that row (nearest-rank, nothing
                interpolated), on the same axis as 01.
              </p>
              {training.overlapped.length > 0 && (
                <p className="caption" style={{ marginTop: '8px' }}>
                  Overlap: the 75th percentile of the {training.first.short} row (
                  {formatNZDk1(training.first.five[3])}) is above the 25th percentile of the{' '}
                  {joinWords(training.overlapped.map((b, i, all) => (i < all.length - 1 ? `${b.key}-` : b.short)))} rows.
                </p>
              )}
              <p className="caption" style={{ marginTop: '8px' }}>
                Rank correlation between training time and pay across the {training.drawn} occupations:{' '}
                <span className="num">{training.rho.toFixed(2)}</span> (Spearman, tied values share their average rank;
                1 would mean pay always rises with training time, 0 no relation).
              </p>
              <p className="caption" style={{ marginTop: '8px' }}>
                {training.noYears} occupations with pay give their training as "No specific training". Tahatū gives
                them no number of years, so they are not in the chart; that is no figure, not 0 years.
              </p>
            </div>
            <SecInfo
              rows={[
                { label: 'Source', value: 'Tahatū occupation pay and training time' },
                { label: 'Shown', value: `${training.drawn} occupations with pay and a training time in years` },
              ]}
            >
              <PayDisclaimer d={meta.pay_disclaimer} compact />
            </SecInfo>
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
            <PayRangeRows groups={training.bands} />
          </div>
          {training.top.sharedQuantiles.length > 1 && (
            <p className="caption" style={{ marginTop: '14px', maxWidth: '760px' }}>
              <strong>{training.top.band.name}:</strong> {training.top.band.occs.length} occupations,{' '}
              {training.top.health} of them in Health. {training.top.sharers.length} occupations
              {training.top.sharersHealth === training.top.sharers.length ? ', all in Health,' : ''} share one middle-band
              midpoint, {formatNZD(training.top.sharedValue)} (for example{' '}
              {joinWords(training.top.sharers.slice(0, 3).map((o) => o.title_en))}), so this row's{' '}
              {joinWords([...training.top.sharedQuantiles])} are the same value.
            </p>
          )}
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
                {quarterLabel(asOf)} than a year earlier. MBIE publishes an index for these groups, not a yearly
                change, so we calculated the change from its index.
              </p>
              <p className="caption" style={{ marginTop: '12px' }}>
                <strong>Reading the bars.</strong> Each bar is a <strong>change rate</strong>, not job volume or
                market share. Right of the zero line: more ads than a year earlier; left: fewer.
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
              <p>{flatBandNote(meta)} The shaded band around zero marks it; bars inside it are grey.</p>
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
              <div className="ind-list" role="list" aria-label="Major group annual change in advertising">
                {bars.map((b) => {
                  const dir = b.pct === null ? null : Math.abs(b.pct) < flatBand ? 'flat' : b.pct > 0 ? 'up' : 'down';
                  const cls = dir === 'up' ? 'pos' : dir === 'down' ? 'neg' : 'flat';
                  const left = b.pct === null ? 0 : Math.min(pctX(0), pctX(b.pct));
                  const w = b.pct === null ? 0 : Math.abs(pctX(b.pct) - pctX(0));
                  return (
                    <div key={b.code} role="listitem" className="ind-row">
                      <span className="ind-name">{b.name}</span>
                      <span className="ind-track" aria-hidden="true">
                        <span className="ind-band" style={{ left: `${pctX(-flatBand)}%`, width: `${pctX(flatBand) - pctX(-flatBand)}%` }} />
                        <span className="ind-zero" style={{ left: `${pctX(0)}%` }} />
                        {b.pct !== null && <span className={`ind-bar ${cls}`} style={{ left: `${left}%`, width: `${w}%` }} />}
                      </span>
                      <span className={`ind-val num ${cls}`}>
                        {b.pct === null ? '—' : `${dir === 'flat' ? '→' : dir === 'up' ? '↗' : '↘'} ${formatSignedPct(b.pct)}`}
                      </span>
                    </div>
                  );
                })}
              </div>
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
            <p className="lede">
              Each cell shows how much more or less a major group was advertised online than a year earlier,
              quarter by quarter, calculated by us from MBIE's index for that group. All cells share{' '}
              <strong>one y axis</strong>. So the slopes compare directly as growth rates. They are not job volume
              or market share.
            </p>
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

        {/* 05 FIELDS */}
        <section className="sec" id="fields" aria-labelledby="fields-heading">
          <div className="eyebrow">05 · {fields.length} Tahatū fields</div>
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
          {/* 06 COVERAGE */}
          <section className="sec sec--last" id="coverage" aria-labelledby="coverage-heading">
            <div className="eyebrow">06 · Data coverage</div>
            <h2 id="coverage-heading" className="h1 sec__title">
              What demand data each occupation has
            </h2>
            <div className="sec-intro">
              <div>
                <p className="lede" style={{ marginBottom: 0 }}>
                  Not every career here has job-ad figures of its own. MBIE publishes job-ad series for ANZSCO groups,
                  not for Tahatū's occupations, and not for every group in every quarter.
                </p>
                <p className="caption" style={{ marginTop: '12px' }}>
                  {meta.counts.published} published occupations in all. Which ANZSCO group an occupation belongs to is
                  this site's mapping, not an official concordance; each profile shows how its match was made.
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
