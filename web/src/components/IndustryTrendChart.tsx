import { useState } from 'react';
import { DATASET_META, INDEX_POINTS, INDUSTRIES_CHART_LIST } from '../data/mockData';
import { formatQuarterShort, formatSignedPct } from '../utils/demand';

const SERIES_STYLE: Record<string, { color: string; dash?: string; offsetY: number }> = {
  Construction: { color: '#15614B', offsetY: -4 },
  IT: { color: '#0B2545', dash: '5 3', offsetY: 12 },
  Hospitality: { color: '#B93815', dash: '2 3', offsetY: 4 },
};

export function IndustryTrendChart() {
  const [focusedIndustry, setFocusedIndustry] = useState<string | null>(null);
  const [hoverQuarter, setHoverQuarter] = useState<string | null>(null);

  const seriesByIndustry = INDUSTRIES_CHART_LIST.map((ind) => ({
    industry: ind,
    points: INDEX_POINTS.filter(
      (p) => p.dim_type === 'industry' && p.dim_value === ind && p.yoy_pct !== null
    ).sort((a, b) => a.period_start.localeCompare(b.period_start)),
  }));

  const quarters = seriesByIndustry[0]?.points.map((p) => p.quarter) ?? [];
  const width = 760;
  const height = 300;
  const padLeft = 52;
  const padRight = 160;
  const padTop = 26;
  const padBottom = 40;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yMin = -50;
  const yMax = 30;
  const ySpan = yMax - yMin;

  const xFor = (idx: number) =>
    padLeft + (quarters.length <= 1 ? plotW / 2 : (idx / (quarters.length - 1)) * plotW);
  const yFor = (val: number) => padTop + ((yMax - val) / ySpan) * plotH;

  const yTicks = [-40, -20, 0, 20];
  const activeQuarter = hoverQuarter ?? quarters[quarters.length - 1];

  return (
    <div className="chart-card">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '12px',
        }}
      >
        <div>
          <div style={{ fontWeight: 600, fontSize: '15.5px', color: 'var(--navy)' }}>
            Industry trajectories (2023–2026)
          </div>
          <div className="mono" style={{ fontSize: '12.5px', color: 'var(--ink-4)' }}>
            YoY % change within each index · {DATASET_META.data_to_label}
          </div>
        </div>
        <div className="g-tabs" role="group" aria-label="Filter industry line">
          <button
            type="button"
            className={`g-tab ${focusedIndustry === null ? 'on' : ''}`}
            onClick={() => setFocusedIndustry(null)}
          >
            All
          </button>
          {INDUSTRIES_CHART_LIST.map((ind) => (
            <button
              key={ind}
              type="button"
              className={`g-tab ${focusedIndustry === ind ? 'on' : ''}`}
              onClick={() => setFocusedIndustry((cur) => (cur === ind ? null : ind))}
            >
              {ind}
            </button>
          ))}
        </div>
      </div>

      <div
        className="mono num"
        style={{
          fontSize: '13px',
          color: 'var(--ink-3)',
          marginBottom: '10px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <span>{formatQuarterShort(activeQuarter)}:</span>
        {seriesByIndustry.map(({ industry, points }) => {
          const pt = points.find((p) => p.quarter === activeQuarter);
          return (
            <span key={industry} style={{ color: SERIES_STYLE[industry].color, fontWeight: 500 }}>
              {industry} {formatSignedPct(pt?.yoy_pct)}
            </span>
          );
        })}
      </div>

      <div className="chart-scroll">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Line chart showing year-on-year hiring change for Construction, IT, and Hospitality from 2023 to 2026."
          onMouseLeave={() => setHoverQuarter(null)}
        >
          {yTicks.map((t) => {
            const y = yFor(t);
            const isZero = t === 0;
            return (
              <g key={t}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke={isZero ? '#0B2545' : '#E2E8F0'}
                  strokeWidth={isZero ? 1.5 : 1}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontFamily="IBM Plex Mono, monospace"
                  fontSize="12"
                  fill={isZero ? '#0B2545' : '#64748B'}
                >
                  {t > 0 ? `+${t}%` : `${t}%`}
                </text>
              </g>
            );
          })}

          {quarters.map((q, idx) => {
            if (!q.endsWith('Q1')) return null;
            return (
              <text
                key={q}
                x={xFor(idx)}
                y={padTop + plotH + 22}
                textAnchor="middle"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="12"
                fill="#64748B"
              >
                {q.slice(0, 4)}
              </text>
            );
          })}

          {hoverQuarter && (
            <line
              x1={xFor(quarters.indexOf(hoverQuarter))}
              y1={padTop}
              x2={xFor(quarters.indexOf(hoverQuarter))}
              y2={padTop + plotH}
              stroke="#64748B"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
          )}

          {seriesByIndustry.map(({ industry, points }) => {
            const st = SERIES_STYLE[industry];
            const dimmed = focusedIndustry !== null && focusedIndustry !== industry;
            const pts = points
              .map((p, idx) => `${xFor(idx).toFixed(1)},${yFor(p.yoy_pct ?? 0).toFixed(1)}`)
              .join(' ');
            const last = points[points.length - 1];
            const lx = xFor(points.length - 1);
            const ly = yFor(last.yoy_pct ?? 0);

            return (
              <g key={industry} opacity={dimmed ? 0.2 : 1}>
                <polyline
                  points={pts}
                  fill="none"
                  stroke={st.color}
                  strokeWidth={focusedIndustry === industry ? 3 : 2.3}
                  strokeDasharray={st.dash}
                  strokeLinejoin="round"
                />
                <circle cx={lx} cy={ly} r={4} fill={st.color} />
                <text
                  x={lx + 8}
                  y={ly + st.offsetY}
                  fontFamily="IBM Plex Sans, sans-serif"
                  fontSize="12.5"
                  fontWeight="600"
                  fill={st.color}
                >
                  {industry}{' '}
                  <tspan fontFamily="IBM Plex Mono, monospace">
                    {formatSignedPct(last.yoy_pct)}
                  </tspan>
                </text>
              </g>
            );
          })}

          {quarters.map((q, idx) => (
            <rect
              key={q}
              x={xFor(idx) - plotW / (quarters.length * 2)}
              y={padTop}
              width={plotW / quarters.length}
              height={plotH}
              fill="transparent"
              onMouseEnter={() => setHoverQuarter(q)}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
