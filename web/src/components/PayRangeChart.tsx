import { useState } from 'react';
import { formatNZD, formatNZDCompact, type OccupationDetail } from '../data/api';

type PayRangeChartProps = { occupation: OccupationDetail };

// Four points from Tahatū (pay_lower, pay_mid_lower, pay_mid_upper, pay_upper),
// NZD per year per the Tahatū API spec. Labels are the field names: what each
// point represents beyond that is not stated in our data, so it is not described.
export function PayRangeChart({ occupation }: PayRangeChartProps) {
  const [hoveredPt, setHoveredPt] = useState<'low' | 'mid' | 'high' | null>(null);
  const pay = occupation.pay;

  if (!pay) {
    return (
      <p className="lede" style={{ marginTop: '12px' }}>
        Tahatū publishes no pay figures for {occupation.title_en.toLowerCase()}. No estimate is
        substituted.
      </p>
    );
  }

  const { lower, mid_lower: midLower, mid_upper: midUpper, upper } = pay;
  const span = Math.max(1, upper - lower);
  const leftPct = ((midLower - lower) / span) * 100;
  const rightPct = ((upper - midUpper) / span) * 100;

  const point = (key: 'low' | 'mid' | 'high', value: string, label: string, colour: string) => (
    <button
      type="button"
      className="pay-pt"
      onMouseEnter={() => setHoveredPt(key)}
      onMouseLeave={() => setHoveredPt(null)}
      onFocus={() => setHoveredPt(key)}
      onBlur={() => setHoveredPt(null)}
    >
      <b className="num" style={{ display: 'block', fontSize: '17px', color: colour }}>
        {value}
      </b>
      <span style={{ fontSize: '13px', color: 'var(--ink-4)' }}>{label}</span>
    </button>
  );

  return (
    <div>
      <p className="lede" style={{ marginTop: '12px' }}>
        Tahatū gives four pay points for this job, from <b>{formatNZD(lower)}</b> to{' '}
        <b>{formatNZD(upper)}</b> a year, with a middle band of{' '}
        <b>
          {formatNZD(midLower)}–{formatNZD(midUpper)}
        </b>
        .
      </p>

      <div className="chart-card" style={{ marginTop: '20px', padding: '24px 26px' }}>
        <div style={{ position: 'relative', height: '70px' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: '38px', height: '2px', background: '#CBD5E1' }} />
          <div
            style={{
              position: 'absolute',
              left: `${leftPct}%`,
              right: `${rightPct}%`,
              top: '26px',
              height: '24px',
              background: 'var(--fern)',
              borderRadius: '4px',
              opacity: hoveredPt && hoveredPt !== 'mid' ? 0.35 : 1,
              transition: 'opacity 0.15s',
            }}
          />
          <div style={{ position: 'absolute', left: 0, top: '28px', width: '2.5px', height: '20px', background: hoveredPt === 'low' ? 'var(--fern)' : 'var(--navy)' }} />
          <div style={{ position: 'absolute', right: 0, top: '28px', width: '2.5px', height: '20px', background: hoveredPt === 'high' ? 'var(--fern)' : 'var(--navy)' }} />
          <div
            className="mono num"
            style={{
              position: 'absolute',
              left: `${leftPct}%`,
              right: `${rightPct}%`,
              top: '2px',
              textAlign: 'center',
              fontSize: '12.5px',
              fontWeight: 500,
              color: 'var(--fern)',
              whiteSpace: 'nowrap',
            }}
          >
            {formatNZDCompact(midLower)}–{formatNZDCompact(midUpper)}
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginTop: '8px' }}>
          {point('low', formatNZD(lower), 'lower', 'var(--navy)')}
          {point('mid', `${formatNZD(midLower)} – ${formatNZD(midUpper)}`, 'mid-lower to mid-upper', 'var(--fern)')}
          {point('high', formatNZD(upper), 'upper', 'var(--navy)')}
        </div>
      </div>

      <p className="caption" style={{ marginTop: '14px' }}>
        Four points published by Tahatū, {pay.unit}.
      </p>
      {/* Tahatū's own words, verbatim (build_data.py PAY_DISCLAIMER); never paraphrase */}
      <blockquote className="pay-disclaimer">
        {pay.disclaimer.text}
        <cite>
          Tahatū, <a className="lnk" href={pay.disclaimer.source.split(' ')[0]} target="_blank" rel="noopener noreferrer">{pay.disclaimer.source}</a>,
          checked {pay.disclaimer.checked}
        </cite>
      </blockquote>
    </div>
  );
}
