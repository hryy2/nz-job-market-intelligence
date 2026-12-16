import { useState } from 'react';
import type { Occupation } from '../types/careers';
import { formatNZD, formatNZDCompact } from '../utils/demand';

type PayRangeChartProps = {
  occupation: Occupation;
  isSample: boolean;
};

export function PayRangeChart({ occupation, isSample }: PayRangeChartProps) {
  const [hoveredPt, setHoveredPt] = useState<'low' | 'mid' | 'high' | null>(null);

  if (
    occupation.has_pay === 0 ||
    occupation.pay_lower === '' ||
    occupation.pay_mid_lower === '' ||
    occupation.pay_mid_upper === '' ||
    occupation.pay_upper === ''
  ) {
    return (
      <div>
        <p className="lede" style={{ marginTop: '12px' }}>
          {isSample
            ? 'Pay figures for this placeholder occupation are marked to load until the full Tahatū export is connected. Nothing is estimated or invented.'
            : `The source dataset does not publish pay bands for ${occupation.title_en.toLowerCase()}. No estimate is substituted.`}
        </p>

        <div className="chart-card" style={{ marginTop: '20px', padding: '24px 26px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div>
              <div className="eyebrow" style={{ color: 'var(--ink-4)' }}>
                Four-point pay range
              </div>
              <div
                className="num mono"
                style={{ fontSize: '20px', fontWeight: 500, color: 'var(--ink-3)', marginTop: '6px' }}
              >
                to load
              </div>
            </div>
            <span className="sample-tag">No invented figures</span>
          </div>
        </div>

        <p className="caption" style={{ marginTop: '14px' }}>
          Pay figures cannot be used for salary negotiation or visa applications.
        </p>
      </div>
    );
  }

  const lower = occupation.pay_lower;
  const midLower = occupation.pay_mid_lower;
  const midUpper = occupation.pay_mid_upper;
  const upper = occupation.pay_upper;

  const span = Math.max(1, upper - lower);
  const leftPct = ((midLower - lower) / span) * 100;
  const rightPct = ((upper - midUpper) / span) * 100;

  return (
    <div>
      <p className="lede" style={{ marginTop: '12px' }}>
        Pay runs from <b>{formatNZD(lower)}</b> starting out to <b>{formatNZD(upper)}</b> at the
        top, with most people earning{' '}
        <b>
          {formatNZD(midLower)}–{formatNZD(midUpper)}
        </b>{' '}
        before tax.
      </p>

      <div className="chart-card" style={{ marginTop: '20px', padding: '24px 26px' }}>
        <div style={{ position: 'relative', height: '70px' }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '38px',
              height: '2px',
              background: '#CBD5E1',
            }}
          />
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
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: '28px',
              width: '2.5px',
              height: '20px',
              background: hoveredPt === 'low' ? 'var(--fern)' : 'var(--navy)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: '28px',
              width: '2.5px',
              height: '20px',
              background: hoveredPt === 'high' ? 'var(--fern)' : 'var(--navy)',
            }}
          />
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

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '12px',
            marginTop: '8px',
          }}
        >
          <button
            type="button"
            className="pay-pt"
            onMouseEnter={() => setHoveredPt('low')}
            onMouseLeave={() => setHoveredPt(null)}
            onFocus={() => setHoveredPt('low')}
            onBlur={() => setHoveredPt(null)}
          >
            <b className="num" style={{ display: 'block', fontSize: '17px', color: 'var(--navy)' }}>
              {formatNZD(lower)}
            </b>
            <span style={{ fontSize: '13px', color: 'var(--ink-4)' }}>starting out (lower)</span>
          </button>

          <button
            type="button"
            className="pay-pt"
            onMouseEnter={() => setHoveredPt('mid')}
            onMouseLeave={() => setHoveredPt(null)}
            onFocus={() => setHoveredPt('mid')}
            onBlur={() => setHoveredPt(null)}
          >
            <b className="num" style={{ display: 'block', fontSize: '17px', color: 'var(--fern)' }}>
              {formatNZD(midLower)} – {formatNZD(midUpper)}
            </b>
            <span style={{ fontSize: '13px', color: 'var(--ink-4)' }}>
              middle band (mid-lower to mid-upper)
            </span>
          </button>

          <button
            type="button"
            className="pay-pt"
            onMouseEnter={() => setHoveredPt('high')}
            onMouseLeave={() => setHoveredPt(null)}
            onFocus={() => setHoveredPt('high')}
            onBlur={() => setHoveredPt(null)}
          >
            <b className="num" style={{ display: 'block', fontSize: '17px', color: 'var(--navy)' }}>
              {formatNZD(upper)}
            </b>
            <span style={{ fontSize: '13px', color: 'var(--ink-4)' }}>
              top of the range (upper)
            </span>
          </button>
        </div>
      </div>

      <p className="caption" style={{ marginTop: '14px' }}>
        Four points published by Tahatū (Census, IDI, Inland Revenue). Pay figures cannot be used
        for salary negotiation or visa applications.
      </p>
    </div>
  );
}
