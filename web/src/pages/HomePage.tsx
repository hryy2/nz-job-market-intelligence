import { useMemo } from 'react';
import type { SiteData } from '../App';
import { CosmicHero } from '../components/CosmicHero';
import { CoveragePanel } from '../components/CoveragePanel';
import { MajorTrendChart } from '../components/MajorTrendChart';
import { PayByField } from '../components/PayByField';
import { PayDisclaimer } from '../components/PayDisclaimer';
import { spaLinkClick } from '../spaLink';
import { formatSignedPct, loadMajorDemand, quarterLabel, useAsync } from '../data/api';

type HomePageProps = {
  site: SiteData;
  onNavigate: (hash: string) => void;
  onBrowseField: (fieldLabel: string) => void;
};

export function HomePage({ site, onNavigate, onBrowseField }: HomePageProps) {
  const major = useAsync(loadMajorDemand, []);
  const asOf = site.meta.data_as_of.fact_vacancy_index_quarterly?.quarter;

  // Latest-quarter annual % change per major group, ranked by that change rate
  // (never by index level: CLAUDE.md hard constraint 1).
  const bars = useMemo(() => {
    if (major.status !== 'ok') return [];
    return Object.entries(major.data.groups)
      .map(([code, g]) => {
        const last = g.series[g.series.length - 1];
        return { code, name: g.name, pct: last.yoy_pct, quarter: last.quarter };
      })
      .filter((b): b is typeof b & { pct: number } => b.pct !== null)
      .sort((a, b) => b.pct - a.pct);
  }, [major]);
  const maxAbs = Math.max(1, ...bars.map((b) => Math.abs(b.pct)));

  // Tahatū's own groups, used for navigation only (never joined to ANZSCO).
  const fields = useMemo(() => {
    const m = new Map<string, { code: string; name: string; occs: typeof site.listing }>();
    for (const o of site.listing) {
      for (const g of o.field ? [o.field] : []) {
        const e = m.get(g.code) ?? { code: g.code, name: g.name, occs: [] };
        e.occs.push(o);
        m.set(g.code, e);
      }
    }
    return [...m.values()].sort((a, b) => a.code.localeCompare(b.code));
  }, [site.listing]);
  const ungrouped = site.listing.filter((o) => o.field === null).length;

  return (
    <main>
      <CosmicHero site={site} onNavigate={onNavigate} />

      <section className="bleed home-section" aria-labelledby="hiring-heading">
        <div className="section-split">
          <div>
            <div className="eyebrow">MBIE Jobs Online · annual change</div>
            <h2 id="hiring-heading" className="h2" style={{ marginTop: '10px' }}>
              Which kinds of work are advertised more than a year ago
            </h2>
            <p className="lede" style={{ marginTop: '14px' }}>
              Change in online job advertising for the eight ANZSCO major groups, {quarterLabel(asOf)}{' '}
              against the same quarter a year earlier.
            </p>
            <p className="caption" style={{ marginTop: '12px', color: 'var(--ink-3)', fontSize: '14px' }}>
              Every bar, and every cell of the chart below, shows the{' '}
              <b style={{ color: 'var(--ink)' }}>change</b> against the same quarter a year earlier, and the
              cells share one y axis. So the groups compare directly as growth rates. They are not job
              volume or market share.
            </p>
            <p className="caption mono" style={{ marginTop: '12px' }}>
              MBIE data to {quarterLabel(asOf)}
            </p>
          </div>

          <div className="ind-stack">
            {major.status === 'error' && (
              <div className="callout-terra" role="alert">
                Could not load demand/major.json: {major.error}
              </div>
            )}
            <div className="ind-list" role="list" aria-label="Major group annual change in advertising">
              {bars.map((b) => {
                const pos = b.pct >= 0;
                const w = (Math.abs(b.pct) / maxAbs) * 100;
                return (
                  <div key={b.code} role="listitem" className="ind">
                    <span className="iname">{b.name}</span>
                    <span className="idiv" aria-hidden="true">
                      <span className="idiv-neg">
                        {!pos && <span className="ifill" style={{ width: `${w}%`, background: 'var(--terra)' }} />}
                      </span>
                      <span className="idiv-pos">
                        {pos && <span className="ifill" style={{ width: `${w}%`, background: 'var(--fern)' }} />}
                      </span>
                    </span>
                    <span className="num ival" style={{ color: pos ? 'var(--fern)' : 'var(--terra)' }}>
                      {pos ? '↗' : '↘'} {formatSignedPct(b.pct)}
                    </span>
                  </div>
                );
              })}
            </div>

            {major.status === 'ok' && <MajorTrendChart major={major.data} asOfQuarter={asOf} />}
          </div>
        </div>
      </section>

      <section className="bleed home-section" aria-labelledby="pay-heading">
        <div className="page">
          <div className="pay-intro">
            <div>
              <div className="eyebrow">Tahatū pay · {site.listing.length} occupations</div>
              <h2 id="pay-heading" className="h2" style={{ marginTop: '10px' }}>
                Where each field's pay sits
              </h2>
              <p className="lede" style={{ marginTop: '14px' }}>
                One dot per occupation, placed at the midpoint between Tahatū's mid-lower and mid-upper
                pay points (our calculation from Tahatū's figures).
              </p>
            </div>
            <PayDisclaimer d={site.meta.pay_disclaimer} compact />
          </div>
          <div style={{ marginTop: '20px' }}>
            <PayByField listing={site.listing} />
          </div>
        </div>
      </section>

      <section className="bleed home-section" aria-labelledby="fields-heading">
        <div className="page">
          <div className="eyebrow">{fields.length} Tahatū fields</div>
          <h2 id="fields-heading" className="h2" style={{ marginTop: '10px' }}>
            Browse by field
          </h2>
          <p className="lede" style={{ marginTop: '10px' }}>
            Careers grouped by Tahatū field, each under its one main field
            {ungrouped > 0 ? `; ${ungrouped} have no field in Tahatū and are listed under Browse all` : ''}.
          </p>

          <div className="dom-grid">
            {fields.map((f) => (
              <article key={f.code} className="dom">
                <div>
                  <div className="dt">{f.name}</div>
                  <span className="dn">{f.occs.length} occupations</span>
                  <ul className="dom-links">
                    {f.occs
                      .filter((o) => o.has_description)
                      .slice(0, 5)
                      .map((o) => (
                        <li key={o.code}>
                          <a
                            href={`#/occupation/${o.code}`}
                            className="dom-occ-btn"
                            onClick={spaLinkClick(onNavigate, `#/occupation/${o.code}`)}
                          >
                            {o.title_en}
                          </a>
                        </li>
                      ))}
                  </ul>
                </div>
                <div>
                  <button type="button" className="lnk" style={{ fontSize: '13.5px' }} onClick={() => onBrowseField(f.name)}>
                    All {f.occs.length} in Browse →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bleed home-section" style={{ paddingBottom: '72px' }} aria-labelledby="coverage-heading">
        <div className="section-split">
          <div>
            <div className="eyebrow">Data coverage</div>
            <h2 id="coverage-heading" className="h2" style={{ marginTop: '10px' }}>
              What demand data each occupation has
            </h2>
            <p className="lede" style={{ marginTop: '14px' }}>
              MBIE publishes job-ad series for ANZSCO groups, not for Tahatū's occupations, and not
              for every group in every quarter.
            </p>
          </div>
          <CoveragePanel meta={site.meta} />
        </div>
      </section>
    </main>
  );
}
