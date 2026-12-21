import { ExternalLink } from 'lucide-react';
import { useCallback, useRef } from 'react';
import type { SiteData } from '../App';
import { DemandChart } from '../components/DemandChart';
import { DistBand } from '../components/DistBand';
import { MappingSummary } from '../components/MappingPanel';
import { PayRangeChart } from '../components/PayRangeChart';
import { SecInfo } from '../components/SecInfo';
import { spaLinkClick } from '../spaLink';
import {
  DIRECTION_ARROW,
  DIRECTION_TEXT,
  flatBandNote,
  formatNZDCompact,
  formatSignedPct,
  inTen,
  ordinal,
  placeAmong,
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

// The pinned "At a glance" card's height, written as --glance-h on the grid so each
// section's info box can pin just below it (and section 1 is never shorter than it);
// the last box's height as --last-info-h, so the card is released together with it.
function useGlanceHeight() {
  const obs = useRef<ResizeObserver | null>(null);
  return useCallback((el: HTMLElement | null) => {
    obs.current?.disconnect();
    obs.current = null;
    if (!el || !el.parentElement) return;
    const grid = el.parentElement;
    const last = grid.querySelector<HTMLElement>('.ps-info--4');
    obs.current = new ResizeObserver(() => {
      grid.style.setProperty('--glance-h', `${el.offsetHeight}px`);
      // the card must leave with the last box, not sit pinned while that box is pushed up under it
      grid.style.setProperty('--last-info-h', `${last?.offsetHeight ?? 0}px`);
    });
    obs.current.observe(el);
    if (last) obs.current.observe(last);
  }, []);
}

export function CareerProfilePage({ site, occupationCode, onNavigate }: CareerProfilePageProps) {
  const glanceRef = useGlanceHeight();
  const known = occupationCode && site.listing.some((o) => o.code === occupationCode);
  const state = useAsync(() => (known ? loadAll(occupationCode!) : Promise.reject(new Error('unknown'))), [occupationCode]);

  if (!known) {
    return (
      <main className="page" style={{ padding: '64px 0' }}>
        <p className="lede">
          No published occupation has the code <span className="mono">{occupationCode ?? '—'}</span>.{' '}
          <a href="#/browse" className="lnk" onClick={spaLinkClick(onNavigate, '#/browse')}>
            Browse all {site.meta.counts.published}
          </a>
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
      // own figure: direction label, always with its number
      const dir = listingEntry?.demand_direction;
      demandText = `${dir ? DIRECTION_TEXT[dir] + ' ' : ''}${formatSignedPct(last.annual_pct_change)}`;
      demandSub = `vs a year earlier, as published by MBIE · ANZSCO ${unit.anzsco_code} · ${quarterLabel(last.quarter)}`;
      tone = dir === 'flat' ? 'neutral' : last.annual_pct_change >= 0 ? 'up' : 'down';
    } else {
      demandText = '—';
      demandSub = `MBIE published no figure for ANZSCO ${unit.anzsco_code} in ${quarterLabel(last.quarter)}; last figure ${quarterLabel(unit.last_quarter)}`;
    }
  } else if ((demand.mode === 'unit_sparse' || demand.mode === 'major_fallback') && demand.major && major) {
    const s = major.groups[demand.major.code].series;
    const last = s[s.length - 1];
    demandText = formatSignedPct(last.yoy_pct);
    demandSub = `${
      demand.mode === 'unit_sparse'
        ? "MBIE has published only a few quarters for this occupation's group"
        : "MBIE publishes no figures for this occupation's group"
    }, so this is the whole '${demand.major.name}' major group, calculated by us from MBIE's index · ${quarterLabel(last.quarter)}`;
    tone = last.yoy_pct === null ? 'neutral' : last.yoy_pct >= 0 ? 'up' : 'down';
  }

  const L = site.listing;
  const cmp = site.meta.comparisons;
  const qLatest = quarterLabel(site.meta.data_as_of.fact_occupation_annual_change?.quarter);
  const payValues = L.map((o) => o.pay_mid_band_midpoint).filter((v): v is number => v !== null);
  const trainValues = L.map((o) => o.training.max_years).filter((v): v is number => v !== null);
  const yoyValues = L.map((o) => o.latest_annual_pct_change).filter((v): v is number => v !== null);
  const flat = cmp.demand_direction.flat_band_pct;
  const le = listingEntry;
  const dir = le?.demand_direction ?? null;

  // Plain-words lines first (counted from the data, see placeAmong), the method below them.
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const payPlace =
    le && le.pay_mid_band_midpoint !== null && le.pay_mid_band_midpoint_percentile !== null
      ? placeAmong(payValues, le.pay_mid_band_midpoint, le.pay_mid_band_midpoint_percentile)
      : null;
  const payGist = payPlace && (
    <p className="vit-gist">
      <b>
        {payPlace.below / payPlace.n >= 0.9
          ? 'Among the highest-paid.'
          : payPlace.above / payPlace.n >= 0.9
            ? 'Among the lowest-paid.'
            : payPlace.below / payPlace.n > 0.5
              ? 'Pays more than most.'
              : payPlace.above / payPlace.n > 0.5
                ? 'Pays less than most.'
                : 'Around the middle for pay.'}
      </b>{' '}
      {payPlace.below === 0
        ? 'No other occupation with Tahatū pay sits lower'
        : `${cap(inTen(payPlace.below, payPlace.n))} occupations with Tahatū pay sit lower`}
      {payPlace.same > 1 ? `; ${payPlace.same - 1} ${payPlace.same === 2 ? 'other has' : 'others have'} exactly the same figure` : ''}.
    </p>
  );
  const trainPlace =
    le && le.training.max_years !== null && le.training_max_years_percentile !== null
      ? placeAmong(trainValues, le.training.max_years, le.training_max_years_percentile)
      : null;
  const trainGist = trainPlace && (
    <p className="vit-gist">
      <b>
        {trainPlace.below / trainPlace.n >= 0.9
          ? 'Among the longest to train for.'
          : trainPlace.above / trainPlace.n >= 0.9
            ? 'Among the quickest to train for.'
            : trainPlace.below / trainPlace.n > 0.5
              ? 'Longer than most.'
              : trainPlace.above / trainPlace.n > 0.5
                ? 'Shorter than most.'
                : 'Around the middle.'}
      </b>{' '}
      {trainPlace.below === 0
        ? 'No occupation with a stated duration takes less time'
        : `${cap(inTen(trainPlace.below, trainPlace.n))} occupations with a stated duration take less time`}
      {Math.round((trainPlace.same / trainPlace.n) * 10) >= 1 ? `, ${inTen(trainPlace.same, trainPlace.n)} the same` : ''}.
    </p>
  );

  const payBand = le && le.pay_mid_band_midpoint !== null && le.pay_mid_band_midpoint_percentile !== null ? (
    <>
      {payGist}
      <DistBand
        values={payValues}
        value={le.pay_mid_band_midpoint}
        binWidth={10000}
        colour="#15614B"
        label={`Middle-band midpoint ${formatNZDCompact(le.pay_mid_band_midpoint)}, ${ordinal(le.pay_mid_band_midpoint_percentile)} percentile of ${cmp.pay_mid_band_midpoint.compared} occupations with Tahatū pay`}
      />
      <p className="vit-band-note">
        Compared on the midpoint of the middle band, {formatNZDCompact(le.pay_mid_band_midpoint)}:{' '}
        <b>{ordinal(le.pay_mid_band_midpoint_percentile)} percentile</b> of {cmp.pay_mid_band_midpoint.compared} occupations with pay
        {le.pay_mid_band_midpoint_percentile_in_field !== null && le.field && (
          <>; {ordinal(le.pay_mid_band_midpoint_percentile_in_field)} percentile of the {le.field_occupations_with_pay} occupations with pay in {le.field.name}</>
        )}
        .
      </p>
    </>
  ) : (
    <p className="vit-band-note vit-band-note--none">
      No band: Tahatū publishes no pay for this job, so it is not placed among the {cmp.pay_mid_band_midpoint.compared} that have pay.
    </p>
  );

  const trainBand = le && le.training.max_years !== null && le.training_max_years_percentile !== null ? (
    <>
      {trainGist}
      <DistBand
        values={trainValues}
        value={le.training.max_years}
        binWidth={1}
        origin={0.5}
        colour="#0B2545"
        label={`Training may take up to ${le.training.max_years} years, ${ordinal(le.training_max_years_percentile)} percentile of ${cmp.training_max_years_percentile.compared} occupations with a duration`}
      />
      <p className="vit-band-note">
        Compared on how long it may take, the upper end of Tahatū's range (
        {`${le.training.max_years} year${le.training.max_years === 1 ? '' : 's'}`}):{' '}
        <b>{ordinal(le.training_max_years_percentile)} percentile</b> of{' '}
        {cmp.training_max_years_percentile.compared} occupations with a duration.
      </p>
    </>
  ) : (
    <p className="vit-band-note vit-band-note--none">
      No band: Tahatū gives {le?.training.no_specific_training ? '“No specific training”' : 'no duration'}, not a number of years,
      so it is not placed among the {cmp.training_max_years_percentile.compared} with a duration.
    </p>
  );

  const demandBand = le && dir && le.latest_annual_pct_change !== null ? (
    <>
      <p className="vit-gist">
        <b>
          {dir === 'up'
            ? 'Advertised more than a year earlier.'
            : dir === 'down'
              ? 'Advertised less than a year earlier.'
              : 'Advertised about as much as a year earlier.'}
        </b>
      </p>
      <DistBand
        values={yoyValues}
        value={le.latest_annual_pct_change}
        binWidth={5}
        colour={dir === 'up' ? '#15614B' : dir === 'down' ? '#B93815' : '#0B2545'}
        zone={[-flat, flat]}
        label={`Annual change ${formatSignedPct(le.latest_annual_pct_change)} among ${cmp.demand_direction.compared} occupations with their own MBIE figure; shaded: the flat band`}
      />
      <p className="vit-band-note">
        The band shows the {cmp.demand_direction.compared} occupations with their own MBIE figure for {qLatest}. {flatBandNote(site.meta)}
      </p>
    </>
  ) : (
    <p className="vit-band-note vit-band-note--none">
      {demand.mode === 'unit_unpublished'
        ? `No band: MBIE published no figure for this group in ${qLatest}; the band compares only occupations whose own group has one.`
        : demand.mode === 'none'
          ? 'No band: no MBIE series matches this occupation.'
          : "No band: the figure above is the whole major group, not this occupation's own group."}
    </p>
  );

  const seriesText =
    (demand.mode === 'unit' || demand.mode === 'unit_unpublished') && unit
      ? `ANZSCO ${unit.anzsco_code}, this occupation's own group`
      : (demand.mode === 'unit_sparse' || demand.mode === 'major_fallback') && demand.major
        ? `Whole major group '${demand.major.name}', not this occupation`
        : 'None: no MBIE series matches this occupation';
  const info2 = [
    {
      label: 'Source',
      value:
        (demand.mode === 'unit' || demand.mode === 'unit_unpublished') && unit
          ? 'MBIE Jobs Online: the annual change MBIE publishes for this group'
          : demand.major
            ? "MBIE Jobs Online index for the major group; annual change calculated by us"
            : 'MBIE Jobs Online',
    },
    { label: 'Series', value: seriesText },
    {
      label: 'Data',
      value:
        demand.mode === 'unit_unpublished' && unit?.last_quarter
          ? `to ${qLatest}; last figure ${quarterLabel(unit.last_quarter)}`
          : `to ${qLatest}`,
    },
  ];

  return (
    <main style={{ paddingBottom: '72px' }}>
      <section className="b-header bleed">
        <div className="page">
          <div className="mono" style={{ fontSize: '13px', color: 'var(--ink-4)', marginBottom: '20px' }}>
            <a href="#/browse" className="lnk" onClick={spaLinkClick(onNavigate, '#/browse')}>
              ← Browse all
            </a>
            <span style={{ marginInline: '8px' }}>/</span>
            <span>{occ.code}</span>
          </div>

          <div className="eyebrow" style={{ color: 'var(--ink-4)' }}>
            {fieldLabel}
          </div>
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
                {pay ? 'a year, the middle of Tahatū\'s range (mid-lower to mid-upper)' : 'Tahatū has no pay figures for this job'}
              </div>
              <div className="vit-band">{payBand}</div>
            </div>

            <div className="b-vit">
              <div style={{ fontSize: '13px', color: 'var(--ink-4)' }}>Training</div>
              <div className="num" style={{ fontSize: '24px', fontWeight: 600, color: entry.training_duration ? 'var(--navy)' : 'var(--ink-4)', marginTop: '4px' }}>
                {entry.training_duration ?? 'Not stated'}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-4)', marginTop: '2px' }}>training duration (Tahatū)</div>
              <div className="vit-band">{trainBand}</div>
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
                {dir ? `${DIRECTION_ARROW[dir]} ` : tone === 'up' ? '↗ ' : tone === 'down' ? '↘ ' : ''}
                {demandText}
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-4)', marginTop: '2px' }}>{demandSub}</div>
              <div className="vit-band">{demandBand}</div>
            </div>
          </div>
        </div>
      </section>

      <div className="page profile-body">
      <div className="ps-row ps-row--1">
      <section className="b-sec ps ps--1">
        <div>
          <h2 className="h2">
            <span className="b-step">1</span>What you would earn
          </h2>
          <PayRangeChart occupation={occ} />
        </div>
      </section>
      </div>

      <div className="ps-row ps-row--2">
      <section className="b-sec ps ps--2">
        <div>
          <h2 className="h2">
            <span className="b-step">2</span>Whether job advertising is rising or falling
          </h2>
          <DemandChart key={occ.code} occupation={occ} unit={unit} major={major} meta={site.meta} />
        </div>
      </section>
      <SecInfo className="ps-info ps-info--2" label="About section 2" rows={info2}>
        <p>Annual % change on a year earlier, not a count of ads. A gap is a quarter with no MBIE figure: not zero.</p>
      </SecInfo>
      </div>

      <div className="ps-row ps-row--3">
      <section className="b-sec ps ps--3">
        <div>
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
      <SecInfo
        className="ps-info ps-info--3"
        label="About section 3"
        rows={[
          { label: 'Source', value: 'Tahatū occupation record (Tertiary Education Commission)' },
          { label: 'Updated', value: `${occ.last_updated.slice(0, 10)} (Tahatū)` },
        ]}
      >
        <p>Description, life on the job and work activities are Tahatū's own wording.</p>
        {what.tasks.some((t) => t.tasks.length > 0) && (
          <p>Group tasks describe the whole Tahatū group named above them, not only this job.</p>
        )}
      </SecInfo>
      </div>

      <div className="ps-row ps-row--4">
      <section className="b-sec ps ps--4" style={{ borderBottom: 0 }}>
        <div>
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
      <SecInfo
        className="ps-info ps-info--4"
        label="About section 4"
        rows={[
          { label: 'Source', value: 'Tahatū entry requirements' },
          { label: 'Updated', value: `${occ.last_updated.slice(0, 10)} (Tahatū)` },
          {
            label: 'Register',
            value: entry.registration ? (
              <>
                {entry.registration.authority}{' '}
                {entry.registration.url && (
                  <a href={entry.registration.url} target="_blank" rel="noopener noreferrer" className="lnk">
                    Official site <ExternalLink size={12} style={{ display: 'inline' }} />
                  </a>
                )}
              </>
            ) : (
              'Tahatū lists no registration body'
            ),
          },
        ]}
      >
        <p>
          {entry.training_duration
            ? 'Training is the duration Tahatū gives, in its own words.'
            : 'Tahatū gives no training duration for this job.'}
          {le?.training.no_specific_training && ' “No specific training” is not a number of years; it is not zero.'}
        </p>
      </SecInfo>
      </div>

      <aside ref={glanceRef} className="profile-aside" aria-labelledby="glance-heading">
        <h2 id="glance-heading" className="aside-h">At a glance</h2>

        <div className="aside-block">
          <div className="aside-k">Field in Tahatū</div>
          <p className="aside-v">{fieldLabel}</p>
          {relatedFields.length > 0 && (
            <p className="aside-v">
              <span className="aside-sub">Related:</span> {relatedFields.map((f) => f.name).join(', ')}
            </p>
          )}
        </div>

        <div className="aside-block">
          <div className="aside-k">Job-ad figures here are for</div>
          <MappingSummary occupation={occ} />
        </div>
      </aside>
      </div>
    </main>
  );
}
