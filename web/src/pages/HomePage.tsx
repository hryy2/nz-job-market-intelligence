import { useMemo } from 'react';
import { HeroLines, HERO_COLOUR, heroSeries } from '../components/HeroLines';
import { HomeSearch } from '../components/HomeSearch';
import { PayDisclaimer } from '../components/PayDisclaimer';
import { ChangeMini, CoverageMini, PayMini, RhoMini } from '../components/HomeMinis';
import { spaLinkClick } from '../spaLink';
import {
  formatIndex,
  formatNZDk1,
  inTen,
  loadMajorDemand,
  quarterLabel,
  useAsync,
  type Meta,
} from '../data/api';
import { demandModeCounts, majorChanges } from '../data/headline';
import { sectionCount, sectionsSentence } from './analysisSections';

// Home: find a career (hero search), plus four figures, each a link to the analysis
// section it comes from (pages/AnalysisPage.tsx). Loads meta.json and demand/major.json
// only; occupations.json is fetched when the search box is first used. Every figure is
// computed from data (data/headline.ts says how each is tied to its section), and each
// has a small hint drawn from the same values (components/HomeMinis.tsx). Below them,
// two cards: Browse and the full analysis.

type HomePageProps = {
  meta: Meta;
  onNavigate: (hash: string) => void;
};

// How closely pay follows training time, in words, from the rank correlation.
function howClosely(rho: number): string {
  if (rho >= 0.7) return 'closely';
  if (rho >= 0.3) return 'but only loosely';
  if (rho >= 0.1) return 'but barely';
  return '';
}

export function HomePage({ meta, onNavigate }: HomePageProps) {
  const major = useAsync(loadMajorDemand, []);
  const asOf = meta.data_as_of.fact_vacancy_index_quarterly?.quarter;
  const unitAsOf = meta.data_as_of.fact_occupation_annual_change?.quarter;
  const flatBand = meta.comparisons.demand_direction.flat_band_pct;
  const hero = useMemo(() => (major.status === 'ok' ? heroSeries(major.data) : null), [major]);
  // Every group, in section 03's order (the small 03 bars show all of them, as 03 does);
  // the quoted highest and lowest come from those with a figure. null from majorChanges (a
  // group not ending on meta's quarter; asserted in build_data.py) means nothing is shown.
  const allChanges = useMemo(() => (major.status === 'ok' ? majorChanges(major.data, asOf) ?? [] : []), [major, asOf]);
  const changes = allChanges.filter((b) => b.pct !== null);
  const top = changes[0];
  const bottom = changes[changes.length - 1];
  const pay = meta.headline.pay;
  const rho = meta.headline.pay_training_rho;
  // null if the five counts do not cover every published occupation (asserted in
  // build_data.py): the block then shows a dash and no bar.
  const modes = demandModeCounts(meta);
  const others = modes
    ? [
        modes.unit_unpublished > 0 && 'an earlier quarter',
        modes.unit_sparse + modes.major_fallback > 0 && 'their wider ANZSCO group',
        modes.none > 0 && 'no chart',
      ].filter((s): s is string => !!s)
    : [];
  const othersText =
    others.length <= 1 ? others.join('') : `${others.slice(0, -1).join(', ')} or ${others[others.length - 1]}`;

  const dirClass = (v: number) => (Math.abs(v) < flatBand ? 'flat' : v > 0 ? 'pos' : 'neg');
  const moreLess = (v: number) => `${v >= 0 ? 'up' : 'down'} ${Math.abs(v).toFixed(1)}%`;
  const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%`;
  const go = (id: string) => spaLinkClick(onNavigate, `#/analysis/${id}`);

  return (
    <main>
      <section className="hero bleed" aria-labelledby="home-heading">
        {major.status === 'ok' && <HeroLines major={major.data} />}
        <div className="hero__inner">
          <div className="hero__eyebrow mono">NZ Job Market Intelligence</div>
          <h1 id="home-heading" className="hero__title">
            {meta.counts.published} careers in Aotearoa, one at a time.
          </h1>
          <p className="hero__sub">
            What the work is, what it pays, how to get in, and whether job advertising for it is rising or
            falling. Built on New Zealand government data.
          </p>
          <HomeSearch count={meta.counts.published} onNavigate={onNavigate} />
        </div>
        {major.status === 'ok' && hero && (
          <p className="hero__caption page mono">
            <span>
              Job-ad index, eight ANZSCO major groups, Dec 2010 = 100. Height is change since Dec 2010, not the
              number of ads.
            </span>
            <span className="hero__key">
              {hero.filter((s) => s.rank === 'high').map((s) => (
                <span key={s.code}>
                  <i style={{ background: HERO_COLOUR.high }} />
                  Highest: {s.name} {s.latest === null ? '' : formatIndex(s.latest)}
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
            <strong>Pay</strong> Tahatū, {meta.headline.pay.n} occupations
          </span>
          <a href="#/browse" className="meta-band__link" onClick={spaLinkClick(onNavigate, '#/browse')}>
            Browse all {meta.counts.published} →
          </a>
        </div>
      </div>

      <section className="page hfig" aria-labelledby="hfig-heading">
        <div className="hfig__head">
          <h2 id="hfig-heading" className="eyebrow">What the data shows</h2>
          <a href="#/analysis" className="lnk mono hfig__all" onClick={spaLinkClick(onNavigate, '#/analysis')}>
            All {sectionCount()} analyses →
          </a>
        </div>
        <div className="hfig__grid">
          <a href="#/analysis/pay" className="hf" onClick={go('pay')}>
            <span className="hf__tag mono">01 · Pay</span>
            <span className="hf__num num">{formatNZDk1(pay.median)}</span>
            <PayMini pay={pay} />
            <span className="hf__text">
              a year for the middle career. {inTen(pay.in_p05_p95, pay.n).replace(/^./, (c) => c.toUpperCase())} are
              between {formatNZDk1(pay.p05)} and {formatNZDk1(pay.p95)}.
            </span>
            <span className="hf__src mono">Tahatū pay, {pay.n} occupations</span>
            <span className="hf__go">Explore pay by field →</span>
          </a>
          <a href="#/analysis/training-pay" className="hf" onClick={go('training-pay')}>
            <span className="hf__tag mono">02 · Pay and training</span>
            <span className="hf__num num">{rho.rho.toFixed(2)}</span>
            <RhoMini rho={rho.rho} />
            <span className="hf__text">
              Longer training goes with higher pay{howClosely(rho.rho) ? `, ${howClosely(rho.rho)}` : ' hardly at all'}.
            </span>
            <span className="hf__src mono">Tahatū pay and training time, {rho.n} occupations</span>
            <span className="hf__go">See pay against training time →</span>
          </a>
          <a href="#/analysis/change" className="hf" onClick={go('change')}>
            <span className="hf__tag mono">03–04 · Job ads, {quarterLabel(asOf)}</span>
            {top && bottom && top !== bottom ? (
              <>
                <span className="hf__num num">
                  <span className={dirClass(top.pct!)}>{signed(top.pct!)}</span>
                  <span className="hf__sep" aria-hidden="true"> / </span>
                  <span className={dirClass(bottom.pct!)}>{signed(bottom.pct!)}</span>
                </span>
                <ChangeMini changes={allChanges} flatBand={flatBand} />
                <span className="hf__text">
                  Job ads for {top.name} {moreLess(top.pct!)} on a year earlier; for {bottom.name}{' '}
                  {moreLess(bottom.pct!)}.
                </span>
              </>
            ) : (
              <span className="hf__text">
                {major.status === 'error'
                  ? `Could not load demand/major.json: ${major.error}`
                  : major.status === 'loading'
                    ? 'Loading…'
                    : '—'}
              </span>
            )}
            <span className="hf__src mono">Calculated by us from MBIE's index; a change rate, not a number of ads</span>
            <span className="hf__go">Compare all eight groups →</span>
          </a>
          <a href="#/analysis/coverage" className="hf" onClick={go('coverage')}>
            <span className="hf__tag mono">07 · Demand data</span>
            {modes ? (
              <>
                <span className="hf__num num">
                  {modes.unit}
                  <span className="hf__of"> of {meta.counts.published}</span>
                </span>
                <CoverageMini modes={modes} />
                <span className="hf__text">
                  careers have job-ad figures of their own for {quarterLabel(unitAsOf)}.
                  {othersText && ` The others show ${othersText}.`}
                </span>
              </>
            ) : (
              <span className="hf__num num">—</span>
            )}
            <span className="hf__src mono">MBIE Jobs Online; this site's ANZSCO mapping</span>
            <span className="hf__go">See demand data coverage →</span>
          </a>
        </div>

        {/* Tahatū's pay note, once per page (01 quotes Tahatū pay): full width under the four
            figures, not inside the grid, so it does not stretch one block. Same compact style
            as the analysis page's. */}
        <div className="sec-intro__full hfig__note">
          <PayDisclaimer d={meta.pay_disclaimer} compact />
        </div>

        <div className="hnext">
          <div className="hnext__card">
            <h3 className="hnext__title">Browse all {meta.counts.published} occupations</h3>
            <p className="hnext__text">
              Narrow the list by field or by name, then sort by pay, by the quickest way in, or by how job ads have
              changed.
            </p>
            <a href="#/browse" className="btn" onClick={spaLinkClick(onNavigate, '#/browse')}>
              Browse occupations →
            </a>
          </div>
          <div className="hnext__card">
            <h3 className="hnext__title">Full analysis</h3>
            {/* made from the analysis page's section list, so it follows sections added or removed */}
            <p className="hnext__text">{sectionsSentence()}</p>
            <a href="#/analysis" className="btn btn--secondary" onClick={spaLinkClick(onNavigate, '#/analysis')}>
              Open the analysis →
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
