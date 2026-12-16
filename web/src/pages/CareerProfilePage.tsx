import { ExternalLink } from 'lucide-react';
import { DATASET_META, OCCUPATIONS, isSampleOccupation } from '../data/mockData';
import type { CorrectionSuggestion } from '../types/careers';
import {
  formatNZDCompact,
  formatSignedPct,
  getActivitiesForOccupation,
  getCrosswalkForOccupation,
  getFieldMapping,
  getOccupationByCode,
  resolveOccupationDemand,
} from '../utils/demand';
import { PayRangeChart } from '../components/PayRangeChart';
import { DemandChart } from '../components/DemandChart';
import { CrosswalkPanel } from '../components/CrosswalkPanel';

type CareerProfilePageProps = {
  occupationCode: string;
  suggestionsByCode: Record<string, CorrectionSuggestion[]>;
  onAddSuggestion: (occupationCode: string, suggestedAnzsco: string, note: string) => void;
  onNavigate: (hash: string) => void;
};

export function CareerProfilePage({
  occupationCode,
  suggestionsByCode,
  onAddSuggestion,
  onNavigate,
}: CareerProfilePageProps) {
  const occupation = getOccupationByCode(occupationCode) ?? OCCUPATIONS[0];
  const isSample = isSampleOccupation(occupation.occupation_code);
  const activities = getActivitiesForOccupation(occupation.occupation_code);
  const crosswalk = getCrosswalkForOccupation(occupation.occupation_code);
  const fieldMapping = getFieldMapping(occupation.occupation_code);
  const demandResolution = resolveOccupationDemand(occupation.occupation_code);

  const payVital =
    occupation.has_pay === 1
      ? `${formatNZDCompact(occupation.pay_mid_lower)} – ${formatNZDCompact(occupation.pay_mid_upper)}`
      : 'to load';

  let demandVitalText = 'Not covered';
  let demandVitalSub = 'not tracked in Jobs Online';
  let demandVitalTone: 'neutral' | 'up' | 'down' = 'neutral';

  if (demandResolution.state === 'own') {
    const pct = demandResolution.latest.annual_pct_change;
    demandVitalText = `${pct >= 0 ? '↗' : '↘'} ${formatSignedPct(pct)}`;
    demandVitalSub = `vs a year ago · ANZSCO ${demandResolution.anzsco_code}${
      isSample ? ' (sample)' : ''
    }`;
    demandVitalTone = pct >= 0 ? 'up' : 'down';
  } else if (demandResolution.state === 'industry_fallback') {
    const pct = demandResolution.latest.yoy_pct ?? 0;
    demandVitalText = `${pct >= 0 ? '↗' : '↘'} ${formatSignedPct(pct)}`;
    demandVitalSub = `vs a year ago · ${demandResolution.industry} fallback`;
    demandVitalTone = pct >= 0 ? 'up' : 'down';
  } else if (demandResolution.state === 'major_group') {
    const pct = demandResolution.latest.yoy_pct ?? 0;
    demandVitalText = `${pct >= 0 ? '↗' : '↘'} ${formatSignedPct(pct)}`;
    demandVitalSub = `Major Group ${demandResolution.major_group} trend (sample)`;
    demandVitalTone = pct >= 0 ? 'up' : 'down';
  }

  return (
    <main style={{ paddingBottom: '72px' }}>
      {/* Full-bleed Profile Header — all inner blocks share .page left edge */}
      <section className="b-header bleed">
        <div className="page">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '20px',
            }}
          >
            <div className="mono" style={{ fontSize: '13px', color: 'var(--ink-4)' }}>
              <button type="button" className="lnk" onClick={() => onNavigate('#/browse')}>
                ← Browse all
              </button>
              <span style={{ marginInline: '8px' }}>/</span>
              <span>{occupation.occupation_code}</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
              <label
                htmlFor="profile-switch-select"
                className="mono"
                style={{ fontSize: '12.5px', color: 'var(--ink-4)' }}
              >
                Switch:
              </label>
              <select
                id="profile-switch-select"
                className="select"
                style={{ width: 'auto', minWidth: '230px', padding: '7px 10px', fontSize: '14px' }}
                value={occupation.occupation_code}
                onChange={(e) => onNavigate(`#/occupation/${e.target.value}`)}
              >
                {OCCUPATIONS.map((o) => (
                  <option key={o.occupation_code} value={o.occupation_code}>
                    {o.occupation_code} · {o.title_en}
                    {isSampleOccupation(o.occupation_code) ? ' (Sample)' : ' (Real)'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className="eyebrow"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '8px',
              color: 'var(--ink-4)',
            }}
          >
            <span>{fieldMapping?.field_label ?? 'New Zealand Occupation'}</span>
            <span>{DATASET_META.data_to_label}</span>
          </div>

          <div
            style={{
              marginTop: '12px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <h1 className="h1">{occupation.title_en}</h1>
            {isSample ? (
              <span className="sample-tag">Sample placeholder · to load</span>
            ) : (
              <span className="real-tag">Verified seed record</span>
            )}
          </div>

          <p
            style={{
              margin: '8px 0 0',
              fontSize: '18px',
              fontWeight: 500,
              color: 'var(--fern)',
            }}
          >
            {occupation.title_mi}
          </p>

          {occupation.alt_titles_en && (
            <p className="prose-limit" style={{ margin: '6px 0 0', fontSize: '14px', color: 'var(--ink-4)' }}>
              Also called {occupation.alt_titles_en}
            </p>
          )}

          {/* 3 Vitals Strip aligned to the same .page left edge */}
          <div className="b-vitals">
            <div className="b-vit">
              <div style={{ fontSize: '13px', color: 'var(--ink-4)' }}>Most people earn</div>
              <div
                className="num"
                style={{
                  fontSize: '24px',
                  fontWeight: 600,
                  color: occupation.has_pay === 1 ? 'var(--navy)' : 'var(--ink-4)',
                  marginTop: '4px',
                }}
              >
                {payVital}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-4)', marginTop: '2px' }}>
                {occupation.has_pay === 1
                  ? 'a year, before tax (middle band)'
                  : 'pay figures to load'}
              </div>
            </div>

            <div className="b-vit">
              <div style={{ fontSize: '13px', color: 'var(--ink-4)' }}>Training</div>
              <div
                className="num"
                style={{
                  fontSize: '24px',
                  fontWeight: 600,
                  color:
                    occupation.training_duration !== 'to load' ? 'var(--navy)' : 'var(--ink-4)',
                  marginTop: '4px',
                }}
              >
                {occupation.training_duration}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-4)', marginTop: '2px' }}>
                {occupation.training_duration !== 'to load' ? 'to get started' : 'duration to load'}
              </div>
            </div>

            <div
              className={`b-vit ${
                demandVitalTone === 'up'
                  ? 'b-vit--up'
                  : demandVitalTone === 'down'
                    ? 'b-vit--down'
                    : ''
              }`}
            >
              <div style={{ fontSize: '13px', color: 'var(--ink-4)' }}>Hiring demand (YoY)</div>
              <div
                className="num"
                style={{
                  fontSize: '24px',
                  fontWeight: 600,
                  color:
                    demandVitalTone === 'up'
                      ? 'var(--fern)'
                      : demandVitalTone === 'down'
                        ? 'var(--terra)'
                        : 'var(--ink-4)',
                  marginTop: '4px',
                }}
              >
                {demandVitalText}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-4)', marginTop: '2px' }}>
                {demandVitalSub}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STEP 1: WHAT YOU WOULD EARN */}
      <section className="b-sec bleed">
        <div className="page">
          <h2 className="h2">
            <span className="b-step">1</span>What you would earn
          </h2>
          <PayRangeChart occupation={occupation} isSample={isSample} />
        </div>
      </section>

      {/* STEP 2: WHETHER ANYONE IS HIRING */}
      <section className="b-sec bleed">
        <div className="page">
          <h2 className="h2">
            <span className="b-step">2</span>Whether anyone is hiring
          </h2>

          <DemandChart
            occupation={occupation}
            resolution={demandResolution}
            isSample={isSample}
          />

          {crosswalk && (
            <CrosswalkPanel
              crosswalk={crosswalk}
              suggestions={suggestionsByCode[occupation.occupation_code] ?? []}
              onSubmitSuggestion={(suggestedAnzsco, note) =>
                onAddSuggestion(occupation.occupation_code, suggestedAnzsco, note)
              }
            />
          )}
        </div>
      </section>

      {/* STEP 3: WHAT THE WORK IS */}
      <section className="b-sec bleed">
        <div className="page">
          <h2 className="h2">
            <span className="b-step">3</span>What the work is
          </h2>

          <p className="lede" style={{ marginTop: '14px' }}>
            {occupation.description_en}
          </p>

          {!isSample && (
            <>
              <p className="prose-limit" style={{ margin: '14px 0 0', fontSize: '15.5px', color: 'var(--ink-2)' }}>
                <b>Kaupapa:</b> {occupation.kaupapa_en}
              </p>
              <p className="prose-limit" style={{ margin: '10px 0 0', fontSize: '15.5px', color: 'var(--ink-2)' }}>
                <b>Life on the job:</b> {occupation.life_on_the_job_en}
              </p>
            </>
          )}

          <div style={{ marginTop: '18px' }}>
            {activities.map((act) => (
              <div key={act.seq} className="act">
                <i>{String(act.seq).padStart(2, '0')}</i>
                <span>{act.activity}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STEP 4: HOW TO GET IN */}
      <section className="b-sec bleed" style={{ borderBottom: 0 }}>
        <div className="page">
          <h2 className="h2">
            <span className="b-step">4</span>How to get in
          </h2>

          <div style={{ marginTop: '16px' }}>
            <div className="fac">
              <div className="fk">Training</div>
              <div className="fv">{occupation.training_duration}</div>
            </div>
            <div className="fac">
              <div className="fk">In short</div>
              <div className="fv">{occupation.entry_summary_en}</div>
            </div>
            <div className="fac">
              <div className="fk">At school</div>
              <div className="fv">{occupation.entry_in_school_en}</div>
            </div>
            <div className="fac">
              <div className="fk">You need</div>
              <div className="fv">{occupation.entry_you_need_en}</div>
            </div>
            <div
              className="fac"
              style={{ borderBottom: occupation.registration_authority ? undefined : 0 }}
            >
              <div className="fk">You may need</div>
              <div className="fv">{occupation.entry_you_may_need_en}</div>
            </div>
            {occupation.registration_authority && (
              <div className="fac" style={{ borderBottom: 0 }}>
                <div className="fk">Registration</div>
                <div className="fv">
                  {occupation.registration_authority}{' '}
                  {occupation.registration_url && (
                    <a
                      href={occupation.registration_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="lnk"
                    >
                      Official site <ExternalLink size={12} style={{ display: 'inline' }} />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          <p className="caption" style={{ marginTop: '14px' }}>
            Fields marked <span className="mono">to load</span> fill in once the full{' '}
            <code className="mono">dim_tahatu_occupation.csv</code> export is loaded.
          </p>
        </div>
      </section>
    </main>
  );
}
