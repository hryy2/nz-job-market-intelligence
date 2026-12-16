import { ExternalLink } from 'lucide-react';
import type { SiteData } from '../App';
import { DemandChart } from '../components/DemandChart';
import { PayRangeChart } from '../components/PayRangeChart';
import {
  formatNZDCompact,
  formatSignedPct,
  loadMajorDemand,
  loadOccupation,
  loadUnitDemand,
  NO_FIELD,
  quarterLabel,
  useAsync,
  type MajorDemand,
  type OccupationDetail,
  type UnitDemand,
} from '../data/api';

type CareerProfilePageProps = {
  site: SiteData;
  occupationCode: string | null;
  onNavigate: (hash: string) => void;
};

type Loaded = { occ: OccupationDetail; unit: UnitDemand | null; major: MajorDemand | null };

async function loadAll(code: string): Promise<Loaded> {
  const occ = await loadOccupation(code);
  const d = occ.mapping.demand;
  const [unit, major] = await Promise.all([
    d.unit ? loadUnitDemand(d.unit.file) : Promise.resolve(null),
    d.major ? loadMajorDemand() : Promise.resolve(null),
  ]);
  return { occ, unit, major };
}

export function CareerProfilePage({ site, occupationCode, onNavigate }: CareerProfilePageProps) {
  const known = occupationCode && site.listing.some((o) => o.code === occupationCode);
  const state = useAsync(() => (known ? loadAll(occupationCode!) : Promise.reject(new Error('unknown'))), [occupationCode]);

  if (!known) {
    return (
      <main className="page" style={{ padding: '64px 0' }}>
        <p className="lede">
          No published occupation has the code <span className="mono">{occupationCode ?? '—'}</span>.{' '}
          <button type="button" className="lnk" onClick={() => onNavigate('#/browse')}>
            Browse all {site.meta.counts.published}
          </button>
        </p>
      </main>
    );
  }
  if (state.status === 'loading') {
    return (
      <main className="page" style={{ padding: '64px 0' }}>
        <p className="lede">Loading…</p>
      </main>
    );
  }
  if (state.status === 'error') {
    return (
      <main className="page" style={{ padding: '64px 0' }}>
        <div className="callout-terra" role="alert">
          <b>Could not load this occupation.</b> {state.error}
        </div>
      </main>
    );
  }

  const { occ, unit, major } = state.data;
  const { what, entry, pay, mapping } = occ;
  const demand = mapping.demand;
  const listingEntry = site.listing.find((o) => o.code === occ.code);
  const fieldLabel = listingEntry?.field?.name ?? NO_FIELD;
  const relatedFields = listingEntry?.related_fields ?? [];

  // Headline demand figure: always says what it is a figure for.
  let demandText = 'No data';
  let demandSub = 'no MBIE series can be matched';
  let tone: 'up' | 'down' | 'neutral' = 'neutral';
  if ((demand.mode === 'unit' || demand.mode === 'unit_unpublished') && unit) {
    const last = unit.series[unit.series.length - 1];
    if (last.annual_pct_change !== null) {
      demandText = formatSignedPct(last.annual_pct_change);
      demandSub = `vs a year earlier · ANZSCO ${unit.anzsco_code} · ${quarterLabel(last.quarter)}`;
      tone = last.annual_pct_change >= 0 ? 'up' : 'down';
    } else {
      demandText = '—';
      demandSub = `MBIE published no figure for ANZSCO ${unit.anzsco_code} in ${quarterLabel(last.quarter)}; last figure ${quarterLabel(unit.last_quarter)}`;
    }
  } else if ((demand.mode === 'unit_sparse' || demand.mode === 'major_fallback') && demand.major && major) {
    const s = major.groups[demand.major.code].series;
    const last = s[s.length - 1];
    demandText = formatSignedPct(last.yoy_pct);
    demandSub = `whole '${demand.major.name}' major group, not this occupation · ${quarterLabel(last.quarter)}`;
    tone = last.yoy_pct === null ? 'neutral' : last.yoy_pct >= 0 ? 'up' : 'down';
  }

  return (
    <main style={{ paddingBottom: '72px' }}>
      <section className="b-header bleed">
        <div className="page">
          <div className="mono" style={{ fontSize: '13px', color: 'var(--ink-4)', marginBottom: '20px' }}>
            <button type="button" className="lnk" onClick={() => onNavigate('#/browse')}>
              ← Browse all
            </button>
            <span style={{ marginInline: '8px' }}>/</span>
            <span>{occ.code}</span>
          </div>

          <div className="eyebrow" style={{ color: 'var(--ink-4)' }}>
            {fieldLabel}
          </div>
          {relatedFields.length > 0 && (
            <p style={{ margin: '6px 0 0', fontSize: '13px', color: 'var(--ink-4)' }}>
              Related fields in Tahatū: {relatedFields.map((f) => f.name).join(', ')}
            </p>
          )}
          <h1 className="h1" style={{ marginTop: '12px' }}>
            {occ.title_en}
          </h1>
          {occ.title_mi && (
            <p style={{ margin: '8px 0 0', fontSize: '18px', fontWeight: 500, color: 'var(--fern)' }}>{occ.title_mi}</p>
          )}
          {occ.alt_titles.length > 0 && (
            <p className="prose-limit" style={{ margin: '6px 0 0', fontSize: '14px', color: 'var(--ink-4)' }}>
              Related titles in Tahatū: {occ.alt_titles.join(', ')}
            </p>
          )}

          <div className="b-vitals">
            <div className="b-vit">
              <div style={{ fontSize: '13px', color: 'var(--ink-4)' }}>Pay, middle band</div>
              <div className="num" style={{ fontSize: '24px', fontWeight: 600, color: pay ? 'var(--navy)' : 'var(--ink-4)', marginTop: '4px' }}>
                {pay ? `${formatNZDCompact(pay.mid_lower)} – ${formatNZDCompact(pay.mid_upper)}` : 'Not published'}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-4)', marginTop: '2px' }}>
                {pay ? 'a year · mid-lower to mid-upper (Tahatū)' : 'Tahatū has no pay figures for this job'}
              </div>
            </div>

            <div className="b-vit">
              <div style={{ fontSize: '13px', color: 'var(--ink-4)' }}>Training</div>
              <div className="num" style={{ fontSize: '24px', fontWeight: 600, color: entry.training_duration ? 'var(--navy)' : 'var(--ink-4)', marginTop: '4px' }}>
                {entry.training_duration ?? 'Not stated'}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-4)', marginTop: '2px' }}>training duration (Tahatū)</div>
            </div>

            <div className={`b-vit ${tone === 'up' ? 'b-vit--up' : tone === 'down' ? 'b-vit--down' : ''}`}>
              <div style={{ fontSize: '13px', color: 'var(--ink-4)' }}>Job ads, annual change</div>
              <div
                className="num"
                style={{
                  fontSize: '24px',
                  fontWeight: 600,
                  color: tone === 'up' ? 'var(--fern)' : tone === 'down' ? 'var(--terra)' : 'var(--ink-4)',
                  marginTop: '4px',
                }}
              >
                {tone === 'up' ? '↗ ' : tone === 'down' ? '↘ ' : ''}
                {demandText}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-4)', marginTop: '2px' }}>{demandSub}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="b-sec bleed">
        <div className="page">
          <h2 className="h2">
            <span className="b-step">1</span>What you would earn
          </h2>
          <PayRangeChart occupation={occ} />
        </div>
      </section>

      <section className="b-sec bleed">
        <div className="page">
          <h2 className="h2">
            <span className="b-step">2</span>Whether job advertising is rising or falling
          </h2>
          <DemandChart key={occ.code} occupation={occ} unit={unit} major={major} meta={site.meta} />
        </div>
      </section>

      <section className="b-sec bleed">
        <div className="page">
          <h2 className="h2">
            <span className="b-step">3</span>What the work is
          </h2>

          {what.description ? (
            <p className="lede" style={{ marginTop: '14px' }}>
              {what.description}
            </p>
          ) : (
            <p className="lede" style={{ marginTop: '14px', color: 'var(--ink-4)' }}>
              Tahatū has no description for this occupation.
            </p>
          )}

          {what.life_on_the_job.length > 0 && (
            <>
              <h3 className="h3-sub">Life on the job</h3>
              <ul className="plain-list">
                {what.life_on_the_job.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </>
          )}

          {what.activities.length > 0 && (
            <>
              <h3 className="h3-sub">Work activities</h3>
              <div>
                {what.activities.map((a, i) => (
                  <div key={i} className="act">
                    <i>{String(i + 1).padStart(2, '0')}</i>
                    <span>{a}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {what.tasks.filter((t) => t.tasks.length > 0).map((t) => (
            <div key={t.minor_code}>
              <h3 className="h3-sub">
                Tasks in the Tahatū group “{t.minor_name}”{t.relation !== 'Primary' ? ` (${t.relation.toLowerCase()})` : ''}
              </h3>
              <ul className="plain-list">
                {t.tasks.map((task, i) => (
                  <li key={i}>{task}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="b-sec bleed" style={{ borderBottom: 0 }}>
        <div className="page">
          <h2 className="h2">
            <span className="b-step">4</span>How to get in
          </h2>

          <div style={{ marginTop: '16px' }}>
            {entry.training_duration && (
              <div className="fac">
                <div className="fk">Training</div>
                <div className="fv">{entry.training_duration}</div>
              </div>
            )}
            {entry.summary && (
              <div className="fac">
                <div className="fk">In short</div>
                <div className="fv">{entry.summary}</div>
              </div>
            )}
            {entry.in_school && (
              <div className="fac">
                <div className="fk">At school</div>
                <div className="fv">{entry.in_school}</div>
              </div>
            )}
            {entry.you_need.length > 0 && (
              <div className="fac">
                <div className="fk">You need</div>
                <div className="fv">
                  <ul className="plain-list">
                    {entry.you_need.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            {entry.you_may_need.length > 0 && (
              <div className="fac">
                <div className="fk">You may need</div>
                <div className="fv">
                  <ul className="plain-list">
                    {entry.you_may_need.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            {entry.registration && (
              <div className="fac" style={{ borderBottom: 0 }}>
                <div className="fk">Registration</div>
                <div className="fv">
                  {entry.registration.authority}{' '}
                  {entry.registration.url && (
                    <a href={entry.registration.url} target="_blank" rel="noopener noreferrer" className="lnk">
                      Official site <ExternalLink size={12} style={{ display: 'inline' }} />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
          <p className="caption" style={{ marginTop: '14px' }}>
            Tahatū record last updated {occ.last_updated.slice(0, 10)}.
          </p>
        </div>
      </section>
    </main>
  );
}
