import { useMemo, useState } from 'react';
import { DATASET_META } from '../data/mockData';
import {
  formatNZDCompact,
  formatSignedPct,
  matchSkillsToOccupations,
  resolveOccupationDemand,
} from '../utils/demand';

type MatchSkillsPageProps = {
  onNavigate: (hash: string) => void;
};

const DEFAULT_INPUT = [
  'Managed accommodation bookings and guest check-in',
  'Supervised reception, room service and housekeeping',
  'Ran bars and restaurants and enforced alcohol laws',
  'Planned events and trained new starters',
].join('\n');

export function MatchSkillsPage({ onNavigate }: MatchSkillsPageProps) {
  const [text, setText] = useState(DEFAULT_INPUT);
  const [removedPhrases, setRemovedPhrases] = useState<string[]>([]);

  const extractedLines = useMemo(() => {
    return text
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !removedPhrases.includes(s));
  }, [text, removedPhrases]);

  const activeQueryText = extractedLines.join(' ');
  const matches = useMemo(() => matchSkillsToOccupations(activeQueryText), [activeQueryText]);

  const handleRemoveLine = (line: string) => {
    setRemovedPhrases((prev) => [...prev, line]);
  };

  const handleTextChange = (val: string) => {
    setText(val);
    setRemovedPhrases([]);
  };

  return (
    <main style={{ paddingBottom: '84px' }}>
      <section className="b-header bleed">
        <div className="page">
          <div className="eyebrow">Work Activity Overlap · {DATASET_META.data_to_label}</div>
          <h1 className="h1" style={{ marginTop: '10px', fontSize: 'clamp(34px, 4.5vw, 44px)' }}>
            You already do some of this work
          </h1>
          <p className="lede" style={{ marginTop: '10px' }}>
            Write down what you have actually done in paid work, volunteering, or study. Mahi
            Tirohanga compares your tasks against each occupation&apos;s detailed work activities.
          </p>

          <div className="match-top" style={{ marginTop: '24px' }}>
            <div>
              <label
                htmlFor="sk"
                style={{
                  display: 'block',
                  fontWeight: 500,
                  fontSize: '14px',
                  color: 'var(--ink-2)',
                  marginBottom: '8px',
                }}
              >
                Write down what you have actually done (one per line, or paste from your CV):
              </label>
              <textarea
                id="sk"
                rows={5}
                className="textarea"
                style={{ border: '1.5px solid var(--navy)', resize: 'vertical' }}
                value={text}
                onChange={(e) => handleTextChange(e.target.value)}
                placeholder="Ran the roster for a team of ten&#10;Handled customer complaints&#10;Built the monthly cost spreadsheet"
              />
              <div
                style={{
                  marginTop: '12px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '12px',
                  alignItems: 'center',
                }}
              >
                <button
                  type="button"
                  className="btn btn--secondary"
                  style={{ height: '40px', padding: '0 14px', fontSize: '13.5px' }}
                  onClick={() => handleTextChange(DEFAULT_INPUT)}
                >
                  Load hospitality example
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  style={{ height: '40px', padding: '0 14px', fontSize: '13.5px' }}
                  onClick={() =>
                    handleTextChange(
                      'Extracted and cleaned datasets using SQL\nBuilt clear charts and recurring cost reports\nWrote and tested software code'
                    )
                  }
                >
                  Load data &amp; tech example
                </button>
                <button
                  type="button"
                  className="lnk"
                  style={{ fontSize: '14px' }}
                  onClick={() => handleTextChange('')}
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="match-tray">
              <div
                className="eyebrow"
                style={{ color: 'var(--ink-4)', marginBottom: '10px' }}
              >
                Read from what you wrote — click × to remove
              </div>
              <div>
                {extractedLines.length === 0 ? (
                  <span style={{ fontSize: '13.5px', color: 'var(--ink-4)' }}>
                    Nothing entered yet.
                  </span>
                ) : (
                  extractedLines.map((line) => (
                    <span key={line} className="sk">
                      {line}{' '}
                      <button
                        type="button"
                        aria-label={`Remove ${line}`}
                        onClick={() => handleRemoveLine(line)}
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>

              <div className="callout-navy" style={{ background: '#fff', fontSize: '13px' }}>
                <b>No percentage match score:</b> Overlapping activities are not qualifications —
                licences, degrees, and registration rules are not compared.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bleed" style={{ paddingTop: '34px' }}>
        <div className="page">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '10px',
            }}
          >
            <h2 className="h2" style={{ fontSize: '24px' }}>
              Careers that use what you wrote
            </h2>
            <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--ink-3)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    width: '10px',
                    height: '10px',
                    background: 'var(--fern-tint)',
                    border: '1px solid #96CFC5',
                    borderRadius: '2px',
                    display: 'inline-block',
                  }}
                />
                Covered
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    width: '10px',
                    height: '10px',
                    background: 'var(--fog-2)',
                    border: '1px solid var(--rule)',
                    borderRadius: '2px',
                    display: 'inline-block',
                  }}
                />
                Not mentioned
              </span>
            </div>
          </div>

          <p className="caption" style={{ color: 'var(--ink-3)', marginBottom: '20px' }}>
            Overlapping activities are not qualifications. Check entry and registration requirements
            on each profile.
          </p>

          {matches.length === 0 ? (
            <div className="callout-navy">
              No overlapping work activities found. Try adding plain work phrases such as managing
              bookings, supervising teams, reading drawings, or SQL reporting.
            </div>
          ) : (
            matches.map((m) => {
              const demand = resolveOccupationDemand(m.occupation.occupation_code);
              const bars = Array.from({ length: m.totalActivities }, (_, i) => (
                <i key={i} className={i < m.matchedCount ? 'f' : ''} />
              ));

              return (
                <article key={m.occupation.occupation_code} className="res">
                  <div className="res-meta">
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <button
                        type="button"
                        className="serif"
                        style={{
                          background: 'none',
                          border: 0,
                          padding: 0,
                          textAlign: 'left',
                          cursor: 'pointer',
                          fontWeight: 600,
                          fontSize: '21px',
                          lineHeight: 1.2,
                          color: 'var(--navy)',
                        }}
                        onClick={() => onNavigate(`#/occupation/${m.occupation.occupation_code}`)}
                      >
                        {m.occupation.title_en}
                      </button>
                      {m.isSample ? (
                        <span className="sample-tag">Sample</span>
                      ) : (
                        <span className="real-tag">Real seed</span>
                      )}
                    </div>

                    <div style={{ marginTop: '6px', fontSize: '13.5px', color: 'var(--ink-3)' }}>
                      {m.occupation.has_pay === 1
                        ? `${formatNZDCompact(m.occupation.pay_mid_lower)}–${formatNZDCompact(
                            m.occupation.pay_mid_upper
                          )} · ${m.occupation.training_duration}`
                        : 'pay to load · training to load'}
                    </div>

                    <div className="num mono" style={{ marginTop: '4px', fontSize: '13px' }}>
                      {demand.state === 'industry_fallback' && (
                        <span
                          style={{
                            color:
                              (demand.latest.yoy_pct ?? 0) >= 0 ? 'var(--fern)' : 'var(--terra)',
                          }}
                        >
                          {demand.industry} {formatSignedPct(demand.latest.yoy_pct)}
                        </span>
                      )}
                      {demand.state === 'own' && (
                        <span
                          style={{
                            color:
                              demand.latest.annual_pct_change >= 0 ? 'var(--fern)' : 'var(--terra)',
                          }}
                        >
                          ANZSCO {demand.anzsco_code}{' '}
                          {formatSignedPct(demand.latest.annual_pct_change)}
                        </span>
                      )}
                      {demand.state === 'major_group' && (
                        <span style={{ color: 'var(--ink-4)' }}>
                          Major group {demand.major_group} {formatSignedPct(demand.latest.yoy_pct)}
                        </span>
                      )}
                      {demand.state === 'no_data' && (
                        <span style={{ color: 'var(--ink-4)' }}>demand not covered</span>
                      )}
                    </div>

                    <div className="meter" aria-hidden="true">
                      {bars}
                    </div>
                    <div
                      className="num"
                      style={{
                        marginTop: '6px',
                        fontWeight: 600,
                        fontSize: '14px',
                        color: 'var(--fern)',
                      }}
                    >
                      {m.matchedCount} of {m.totalActivities} activities
                    </div>
                  </div>

                  <div>
                    <div
                      className="eyebrow"
                      style={{ color: 'var(--ink-4)', marginBottom: '8px' }}
                    >
                      Activity breakdown
                    </div>
                    <div>
                      {m.matchedActivities.map(({ activity }) => (
                        <span key={activity.seq} className="hit">
                          {activity.activity}
                        </span>
                      ))}
                      {m.unmatchedActivities.map((act) => (
                        <span key={act.seq} className="gap">
                          {act.activity}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })
          )}

          <p className="caption" style={{ marginTop: '18px' }}>
            Pay figures cannot be used for salary negotiation or visa applications. Overlapping
            activities are not qualifications.
          </p>
        </div>
      </section>
    </main>
  );
}
