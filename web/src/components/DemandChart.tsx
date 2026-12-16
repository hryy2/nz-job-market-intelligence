import { useState } from 'react';
import { DATASET_META } from '../data/mockData';
import type { DemandResolution, Occupation } from '../types/careers';
import { formatQuarterShort, formatSignedPct } from '../utils/demand';

type DemandChartProps = {
  occupation: Occupation;
  resolution: DemandResolution;
  isSample: boolean;
};

type PlotPoint = {
  quarter: string;
  value: number;
  indexValue?: number;
};

export function DemandChart({ occupation, resolution, isSample }: DemandChartProps) {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (resolution.state === 'no_data') {
    return (
      <div style={{ marginTop: '18px' }}>
        <div className="callout-navy">
          <b>Official employment demand statistics do not cover this occupation.</b>{' '}
          {resolution.reason} This absence means Jobs Online does not track a separate series for{' '}
          {occupation.title_en.toLowerCase()} — it does not mean there is no demand for the work.
        </div>
      </div>
    );
  }

  let points: PlotPoint[] = [];
  let seriesLabel = '';

  if (resolution.state === 'own') {
    points = resolution.series.map((s) => ({
      quarter: s.quarter,
      value: s.annual_pct_change,
    }));
    seriesLabel = `ANZSCO ${resolution.anzsco_code} (${resolution.anzsco_title})`;
  } else if (resolution.state === 'industry_fallback') {
    points = resolution.series
      .filter((s) => s.yoy_pct !== null)
      .map((s) => ({
        quarter: s.quarter,
        value: s.yoy_pct as number,
        indexValue: s.index_value,
      }));
    seriesLabel = resolution.industry;
  } else if (resolution.state === 'major_group') {
    points = resolution.series
      .filter((s) => s.yoy_pct !== null)
      .map((s) => ({
        quarter: s.quarter,
        value: s.yoy_pct as number,
        indexValue: s.index_value,
      }));
    seriesLabel = resolution.major_group_label;
  }

  if (points.length === 0) {
    return (
      <div style={{ marginTop: '18px' }}>
        <div className="callout-navy">Demand series to load.</div>
      </div>
    );
  }

  const plotW = 820;
  const topY = 12;
  const bottomY = 248;
  const minVal = Math.min(-45, ...points.map((p) => p.value)) - 5;
  const maxVal = Math.max(25, ...points.map((p) => p.value)) + 5;
  const span = Math.max(20, maxVal - minVal);

  const xFor = (idx: number) =>
    points.length <= 1 ? plotW / 2 : (idx / (points.length - 1)) * plotW;
  const yFor = (val: number) => bottomY - ((val - minVal) / span) * (bottomY - topY);

  const yZero = yFor(0);
  const polyPoints = points
    .map((p, idx) => `${xFor(idx).toFixed(1)},${yFor(p.value).toFixed(1)}`)
    .join(' ');
  const areaPoints = `0,${yZero.toFixed(1)} ${polyPoints} ${plotW},${yZero.toFixed(1)}`;

  let troughIdx = 0;
  let peakIdx = 0;
  points.forEach((p, idx) => {
    if (p.value < points[troughIdx].value) troughIdx = idx;
    if (p.value > points[peakIdx].value) peakIdx = idx;
  });

  const lastIdx = points.length - 1;
  const latestPt = points[lastIdx];
  const latestIsUp = latestPt.value >= 0;
  const strokeColor = latestIsUp ? '#15614B' : '#B93815';

  const priorOwn =
    resolution.state === 'industry_fallback' && resolution.priorOwnSeries
      ? resolution.priorOwnSeries
      : [];
  const priorCoords = priorOwn
    .map((po) => {
      const idx = points.findIndex((p) => p.quarter === po.quarter);
      if (idx === -1) return null;
      return {
        x: xFor(idx),
        y: yFor(po.annual_pct_change),
        quarter: po.quarter,
        val: po.annual_pct_change,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const activeIdx = hoverIdx !== null ? hoverIdx : null;
  const activePt = activeIdx !== null ? points[activeIdx] : null;
  const yTicks = [-40, -20, 0, 20].filter((t) => t >= minVal && t <= maxVal);

  return (
    <div>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginTop: '12px',
        }}
      >
        <div
          className="mono num"
          style={{ fontSize: '13px', color: 'var(--fern)' }}
          aria-live="polite"
        >
          {activePt
            ? `${formatQuarterShort(activePt.quarter)}: ${seriesLabel} ${formatSignedPct(
                activePt.value
              )}${
                activePt.indexValue !== undefined
                  ? ` (Index ${activePt.indexValue}, Dec 2010 = 100)`
                  : ''
              }`
            : `Hover chart to inspect quarter · ${DATASET_META.data_to_label}${
                isSample ? ' · Sample demand series' : ''
              }`}
        </div>

        <div className="g-tabs" role="tablist" aria-label="Demand view">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'chart'}
            className={`g-tab ${viewMode === 'chart' ? 'on' : ''}`}
            onClick={() => setViewMode('chart')}
          >
            Chart
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'table'}
            className={`g-tab ${viewMode === 'table' ? 'on' : ''}`}
            onClick={() => setViewMode('table')}
          >
            Table
          </button>
        </div>
      </div>

      <div className="chart-card" style={{ marginTop: '18px' }}>
        {viewMode === 'chart' ? (
          <div className="chart-scroll">
            <svg
              viewBox="-56 -28 940 318"
              style={{ width: '100%', height: 'auto', display: 'block', cursor: 'crosshair' }}
              role="img"
              aria-label={`Hiring demand chart for ${occupation.title_en}: latest ${formatQuarterShort(
                latestPt.quarter
              )} is ${formatSignedPct(latestPt.value)}.`}
              onMouseLeave={() => setHoverIdx(null)}
            >
              {yTicks.map((t) => {
                const y = yFor(t);
                const isZero = t === 0;
                return (
                  <g key={t}>
                    <line
                      x1={0}
                      y1={y}
                      x2={plotW}
                      y2={y}
                      stroke={isZero ? '#0B2545' : '#E2E8F0'}
                      strokeWidth={isZero ? 1.5 : 1}
                    />
                    <text
                      x={-10}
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

              <polygon points={areaPoints} fill={strokeColor} fillOpacity="0.08" />

              <polyline
                points={polyPoints}
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.6"
                strokeLinejoin="round"
              />

              {priorCoords.length > 0 && (
                <g>
                  <polyline
                    points={priorCoords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
                    fill="none"
                    stroke="#0B2545"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                  />
                  {(() => {
                    const end = priorCoords[priorCoords.length - 1];
                    return (
                      <>
                        <circle
                          cx={end.x}
                          cy={end.y}
                          r="4.5"
                          fill="#FFFFFF"
                          stroke="#0B2545"
                          strokeWidth="2.5"
                        />
                        <line
                          x1={end.x}
                          y1={end.y}
                          x2={end.x + 26}
                          y2={end.y - 30}
                          stroke="#64748B"
                          strokeWidth="1"
                        />
                        <text
                          x={end.x + 32}
                          y={end.y - 32}
                          fontFamily="IBM Plex Sans, sans-serif"
                          fontSize="13"
                          fontWeight="600"
                          fill="#0B2545"
                        >
                          This occupation&apos;s own series stops here
                        </text>
                        <text
                          x={end.x + 32}
                          y={end.y - 15}
                          fontFamily="IBM Plex Sans, sans-serif"
                          fontSize="12.5"
                          fill="#475569"
                        >
                          too few ads to publish after {formatQuarterShort(end.quarter)}
                        </text>
                      </>
                    );
                  })()}
                </g>
              )}

              {troughIdx !== lastIdx && points[troughIdx].value < 0 && (
                <g>
                  <circle
                    cx={xFor(troughIdx)}
                    cy={yFor(points[troughIdx].value)}
                    r="4"
                    fill="#B93815"
                  />
                  <text
                    x={xFor(troughIdx) + 12}
                    y={Math.min(258, yFor(points[troughIdx].value) + 18)}
                    fontFamily="IBM Plex Sans, sans-serif"
                    fontSize="13"
                    fontWeight="600"
                    fill="#B93815"
                  >
                    {formatSignedPct(points[troughIdx].value)}, lowest quarter (
                    {formatQuarterShort(points[troughIdx].quarter)})
                  </text>
                </g>
              )}

              {peakIdx !== lastIdx && points[peakIdx].value > 0 && priorCoords.length === 0 && (
                <g>
                  <circle
                    cx={xFor(peakIdx)}
                    cy={yFor(points[peakIdx].value)}
                    r="4"
                    fill="#15614B"
                  />
                  <text
                    x={xFor(peakIdx)}
                    y={Math.max(-6, yFor(points[peakIdx].value) - 10)}
                    textAnchor={peakIdx < 2 ? 'start' : 'middle'}
                    fontFamily="IBM Plex Sans, sans-serif"
                    fontSize="12.5"
                    fontWeight="600"
                    fill="#15614B"
                  >
                    Peak {formatSignedPct(points[peakIdx].value)} (
                    {formatQuarterShort(points[peakIdx].quarter)})
                  </text>
                </g>
              )}

              <circle cx={xFor(lastIdx)} cy={yFor(latestPt.value)} r="5" fill={strokeColor} />
              <text
                x={xFor(lastIdx) - 10}
                y={yFor(latestPt.value) - 14}
                textAnchor="end"
                fontFamily="IBM Plex Mono, monospace"
                fontSize="15"
                fontWeight="600"
                fill={strokeColor}
              >
                {latestIsUp ? '↗' : '↘'} {formatSignedPct(latestPt.value)}
              </text>

              {activeIdx !== null && activePt && (
                <g>
                  <line
                    x1={xFor(activeIdx)}
                    y1={10}
                    x2={xFor(activeIdx)}
                    y2={256}
                    stroke="#0B2545"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <circle cx={xFor(activeIdx)} cy={yFor(activePt.value)} r="4.5" fill="#0B2545" />
                </g>
              )}

              {points.map((p, idx) => {
                if (!p.quarter.endsWith('Q1')) return null;
                return (
                  <text
                    key={p.quarter}
                    x={xFor(idx)}
                    y={274}
                    textAnchor="middle"
                    fontFamily="IBM Plex Mono, monospace"
                    fontSize="12"
                    fill="#64748B"
                  >
                    {p.quarter.slice(0, 4)}
                  </text>
                );
              })}

              {points.map((p, idx) => (
                <rect
                  key={p.quarter}
                  x={xFor(idx) - plotW / (points.length * 2)}
                  y={topY}
                  width={plotW / points.length}
                  height={bottomY - topY + 12}
                  fill="transparent"
                  tabIndex={0}
                  role="button"
                  aria-label={`${formatQuarterShort(p.quarter)}: ${formatSignedPct(p.value)}`}
                  onMouseEnter={() => setHoverIdx(idx)}
                  onFocus={() => setHoverIdx(idx)}
                />
              ))}
            </svg>
          </div>
        ) : (
          <div className="chart-scroll">
            <table className="g-table">
              <thead>
                <tr>
                  <th>Quarter</th>
                  {resolution.state === 'industry_fallback' && (
                    <th>ANZSCO {resolution.suppressed_anzsco_code}</th>
                  )}
                  <th>{seriesLabel} (YoY)</th>
                </tr>
              </thead>
              <tbody>
                {points.map((p) => {
                  const ownMatch = priorOwn.find((o) => o.quarter === p.quarter);
                  return (
                    <tr key={p.quarter}>
                      <td className="num">{formatQuarterShort(p.quarter)}</td>
                      {resolution.state === 'industry_fallback' && (
                        <td
                          className="num"
                          style={{ color: ownMatch ? 'var(--navy)' : 'var(--ink-4)' }}
                        >
                          {ownMatch
                            ? formatSignedPct(ownMatch.annual_pct_change)
                            : 'Suppressed (low volume)'}
                        </td>
                      )}
                      <td
                        className="num"
                        style={{
                          color: p.value >= 0 ? 'var(--fern)' : 'var(--terra)',
                          fontWeight: 500,
                        }}
                      >
                        {formatSignedPct(p.value)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {resolution.state === 'industry_fallback' && (
        <div className="callout-terra">
          <b>Why the occupation series falls back:</b> ANZSCO {resolution.suppressed_anzsco_code}{' '}
          ({resolution.suppressed_anzsco_title}) has carried too few advertisements to publish
          {priorCoords.length > 0
            ? ` since ${formatQuarterShort(priorCoords[priorCoords.length - 1].quarter)}`
            : ' this quarter'}
          , so the chart shows the <b>{resolution.industry}</b> industry series instead. That is a
          gap in the statistics, not an absence of jobs.
        </div>
      )}

      {resolution.state === 'major_group' && (
        <div className="callout-navy">
          <b>Broad ANZSCO major-group fallback:</b> No single ANZSCO unit code applies to{' '}
          {occupation.title_en.toLowerCase()} (closest reference group: ANZSCO{' '}
          {resolution.absent_code}). The chart shows the broad <b>{resolution.major_group_label}</b>{' '}
          trend instead.
        </div>
      )}
    </div>
  );
}
