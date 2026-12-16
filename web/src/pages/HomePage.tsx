import { useMemo } from 'react';
import {
  BROWSE_DOMAINS,
  DATASET_META,
  HOME_INDUSTRY_BARS,
  OCCUPATIONS,
  OCCUPATION_FIELD_MAP,
  isSampleOccupation,
} from '../data/mockData';
import { CosmicHero } from '../components/CosmicHero';
import { IndustryTrendChart } from '../components/IndustryTrendChart';

type HomePageProps = {
  onNavigate: (hash: string) => void;
  onBrowseField: (fieldLabel: string) => void;
};

export function HomePage({ onNavigate, onBrowseField }: HomePageProps) {
  const maxPos = 19.1;
  const maxNeg = 8.6;

  const occupationsByField = useMemo(() => {
    const map = new Map<string, typeof OCCUPATIONS>();
    for (const occ of OCCUPATIONS) {
      const mapping = OCCUPATION_FIELD_MAP.find((m) => m.occupation_code === occ.occupation_code);
      const label = mapping?.field_label ?? 'Other';
      const arr = map.get(label) ?? [];
      arr.push(occ);
      map.set(label, arr);
    }
    return map;
  }, []);

  return (
    <main>
      <CosmicHero onNavigate={onNavigate} />

      {/* Section 1: .section-split aligns heading column and bars/chart column to one left edge */}
      <section className="bleed home-section" aria-labelledby="hiring-heading">
        <div className="section-split">
          <div>
            <div className="eyebrow">MBIE Jobs Online · YoY Change</div>
            <h2 id="hiring-heading" className="h2" style={{ marginTop: '10px' }}>
              Who is hiring more than last year
            </h2>
            <p className="lede" style={{ marginTop: '14px' }}>
              Change in online job advertising, Apr–Jun 2026 against the same quarter a year
              earlier.
            </p>
            <p className="caption" style={{ marginTop: '12px', color: 'var(--ink-3)', fontSize: '14px' }}>
              This is <b style={{ color: 'var(--ink)' }}>change</b> around a zero baseline within
              each series, not job volume or market share.
            </p>
            <p className="caption mono" style={{ marginTop: '12px' }}>
              {DATASET_META.data_to_label}
            </p>
          </div>

          <div className="ind-stack">
            <div className="ind-list" role="list" aria-label="Industry hiring change vs last year">
              {HOME_INDUSTRY_BARS.map((ind) => {
                const pos = ind.pct >= 0;
                const w = pos
                  ? Math.min(100, (ind.pct / maxPos) * 100)
                  : Math.min(100, (Math.abs(ind.pct) / maxNeg) * 100);
                return (
                  <button
                    key={ind.name}
                    type="button"
                    role="listitem"
                    className="ind"
                    onClick={() => onNavigate('#/occupation/T00048')}
                  >
                    <span className="iname">{ind.name}</span>
                    <span className="idiv" aria-hidden="true">
                      <span className="idiv-neg">
                        {!pos && (
                          <span
                            className="ifill"
                            style={{ width: `${w}%`, background: 'var(--terra)' }}
                          />
                        )}
                      </span>
                      <span className="idiv-pos">
                        {pos && (
                          <span
                            className="ifill"
                            style={{ width: `${w}%`, background: 'var(--fern)' }}
                          />
                        )}
                      </span>
                    </span>
                    <span
                      className="num ival"
                      style={{ color: pos ? 'var(--fern)' : 'var(--terra)' }}
                    >
                      {pos ? `↗ +${ind.pct}%` : `↘ −${Math.abs(ind.pct)}%`}
                    </span>
                  </button>
                );
              })}
            </div>

            <IndustryTrendChart />
          </div>
        </div>
      </section>

      {/* Section 2: Browse by field (all inside .page so left edge matches .section-split) */}
      <section
        className="bleed home-section"
        style={{ paddingBottom: '72px' }}
        aria-labelledby="fields-heading"
      >
        <div className="page">
          <div className="eyebrow">12 fields</div>
          <h2 id="fields-heading" className="h2" style={{ marginTop: '10px' }}>
            Browse by field
          </h2>
          <p className="lede" style={{ marginTop: '10px' }}>
            Explore careers grouped by Tahatū field. Only <b>Accommodation manager (T00048)</b>{' '}
            carries full verified figures in this scaffold; all other loaded records are marked{' '}
            <span className="mono">Sample</span>.
          </p>

          <div className="dom-grid">
            {BROWSE_DOMAINS.map((dom) => {
              const occs = dom.fieldMatch ? occupationsByField.get(dom.fieldMatch) ?? [] : [];
              return (
                <article key={dom.name} className="dom">
                  <div>
                    <div className="dt">{dom.name}</div>
                    <span className="dn">{dom.sub}</span>
                    {occs.length > 0 && (
                      <ul className="dom-links">
                        {occs.map((occ) => (
                          <li key={occ.occupation_code}>
                            <button
                              type="button"
                              className="dom-occ-btn"
                              onClick={() => onNavigate(`#/occupation/${occ.occupation_code}`)}
                            >
                              {occ.title_en}
                            </button>{' '}
                            {isSampleOccupation(occ.occupation_code) ? (
                              <span
                                className="mono"
                                style={{ fontSize: '12px', color: 'var(--ink-4)' }}
                              >
                                (sample)
                              </span>
                            ) : (
                              <span
                                className="mono"
                                style={{ fontSize: '12px', color: 'var(--fern)' }}
                              >
                                (real)
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <button
                      type="button"
                      className="lnk"
                      style={{ fontSize: '13.5px' }}
                      onClick={() =>
                        dom.fieldMatch ? onBrowseField(dom.fieldMatch) : onNavigate('#/browse')
                      }
                    >
                      {dom.fieldMatch ? 'Filter in Browse →' : 'Browse directory →'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
