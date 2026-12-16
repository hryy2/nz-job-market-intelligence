import { useState } from 'react';
import { formatSignedPct, quarterLabel, type MajorDemand } from '../data/api';

const COLOURS = ['#0B2545', '#15614B', '#B93815', '#7C3AED', '#0E7490', '#A16207', '#BE185D', '#475569'];
const WINDOW = 16; // last four years of quarters

type Props = { major: MajorDemand; asOfQuarter: string | undefined };

// Annual % change (yoy_pct) of the 8 ANZSCO major groups. Only change rates are
// plotted: the index levels of different series are not comparable.
export function MajorTrendChart({ major, asOfQuarter }: Props) {
  const codes = Object.keys(major.groups).sort();
  const [focus, setFocus] = useState<string | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  const full = major.groups[codes[0]].series;
  const start = Math.max(0, full.length - WINDOW);
  const quarters = full.slice(start).map((p) => p.quarter);
  const series = codes.map((c) => ({
    code: c,
    name: major.groups[c].name,
    pts: major.groups[c].series.slice(start).map((p) => p.yoy_pct),
  }));

  const vals = series.flatMap((s) => s.pts).filter((v): v is number => v !== null);
  const yMin = Math.floor(Math.min(0, ...vals) / 10) * 10;
  const yMax = Math.ceil(Math.max(0, ...vals) / 10) * 10;
  const width = 760;
  const height = 300;
  const padL = 52;
  const padR = 24;
  const padT = 16;
  const padB = 36;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const x = (i: number) => padL + (quarters.length <= 1 ? plotW / 2 : (i / (quarters.length - 1)) * plotW);
  const y = (v: number) => padT + ((yMax - v) / Math.max(1, yMax - yMin)) * plotH;
  const ticks: number[] = [];
  for (let t = yMin; t <= yMax; t += yMax - yMin > 60 ? 20 : 10) ticks.push(t);
  const active = hover ?? quarters.length - 1;

  const pathOf = (pts: (number | null)[]) => {
    let d = '';
    let pen = false;
    pts.forEach((v, i) => {
      if (v === null) {
        pen = false; // never draw through a quarter MBIE did not publish
        return;
      }
      d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)} `;
      pen = true;
    });
    return d;
  };

  return (
    <div className="chart-card">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px 12px' }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: '15.5px', color: 'var(--navy)' }}>
            ANZSCO major groups, annual % change
          </div>
          <div className="mono" style={{ fontSize: '12.5px', color: 'var(--ink-4)' }}>
            Each quarter vs the same quarter a year earlier · MBIE data to {quarterLabel(asOfQuarter)}
          </div>
        </div>
      </div>

      <div className="g-tabs" role="group" aria-label="Highlight a major group" style={{ marginTop: '10px', flexWrap: 'wrap' }}>
        <button type="button" className={`g-tab ${focus === null ? 'on' : ''}`} onClick={() => setFocus(null)}>
          All
        </button>
        {series.map((s, i) => (
          <button
            key={s.code}
            type="button"
            className={`g-tab ${focus === s.code ? 'on' : ''}`}
            onClick={() => setFocus((f) => (f === s.code ? null : s.code))}
            style={{ borderLeft: `3px solid ${COLOURS[i]}` }}
          >
            {s.name}
          </button>
        ))}
      </div>

      <div className="mono num" style={{ fontSize: '12.5px', color: 'var(--ink-3)', margin: '10px 0', display: 'flex', flexWrap: 'wrap', gap: '4px 14px' }}>
        <span>{quarterLabel(quarters[active])}:</span>
        {series.map((s, i) => (
          <span key={s.code} style={{ color: COLOURS[i], opacity: focus && focus !== s.code ? 0.35 : 1 }}>
            {s.name} {formatSignedPct(s.pts[active])}
          </span>
        ))}
      </div>

      <div className="chart-scroll">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Line chart of annual percentage change in online job advertising for the eight ANZSCO major groups."
          onMouseLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={padL} y1={y(t)} x2={width - padR} y2={y(t)} stroke={t === 0 ? '#0B2545' : '#E2E8F0'} strokeWidth={t === 0 ? 1.5 : 1} />
              <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="12" fill={t === 0 ? '#0B2545' : '#64748B'}>
                {t > 0 ? `+${t}%` : `${t}%`}
              </text>
            </g>
          ))}
          {quarters.map((q, i) =>
            q.endsWith('Q1') ? (
              <text key={q} x={x(i)} y={padT + plotH + 22} textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="12" fill="#64748B">
                {q.slice(0, 4)}
              </text>
            ) : null
          )}
          {hover !== null && (
            <line x1={x(hover)} y1={padT} x2={x(hover)} y2={padT + plotH} stroke="#64748B" strokeDasharray="3 3" />
          )}
          {series.map((s, i) => {
            const on = focus === null || focus === s.code;
            return (
              <path
                key={s.code}
                d={pathOf(s.pts)}
                fill="none"
                stroke={COLOURS[i]}
                strokeWidth={focus === s.code ? 3 : 1.8}
                opacity={on ? 1 : 0.15}
                strokeLinejoin="round"
              />
            );
          })}
          {quarters.map((q, i) => (
            <rect
              key={q}
              x={x(i) - plotW / (quarters.length * 2)}
              y={padT}
              width={plotW / quarters.length}
              height={plotH}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
