import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  formatSignedPct,
  quarterLabel,
  type MajorDemand,
  type Meta,
  type OccupationDetail,
  type UnitDemand,
} from '../data/api';
import { fitAxis } from './axis';
import { MappingPanel } from './MappingPanel';

// Renders occupation.mapping.demand under the DATA CONTRACT in etl/build_data.py:
//  1. never without mapping: MappingPanel (tier_label + reason verbatim) is part of this component
//  2. banner at chart-title level, above the chart; the title names what is plotted
//  5. data_as_of from meta.json
//  6. a line never crosses null, no zero fill, no interpolation; own line ends at its
//     last non-null quarter with an end-point marker, blank after it
//  7. unit_unpublished: own series is the chart; major group only as a secondary line
//
// Always drawn, in every mode that has a chart: a thin light line for all job ads in
// New Zealand (MBIE's national TotalsIndex, annual change calculated by our ETL), so a
// figure for one group can be read against the whole country. A reference, never a
// competing series: lighter and thinner than the main line, solid where the optional
// major-group line is dashed.

type Props = {
  occupation: OccupationDetail;
  unit: UnitDemand | null;
  major: MajorDemand | null;
  meta: Meta;
};

type Row = { quarter: string; primary: number | null; compare: number | null; national: number | null };

const NATIONAL_STROKE = '#B6C0CC';
const NATIONAL_W = 1.3;

const RECENT = 20; // default window: five years of quarters

export function DemandChart({ occupation, unit, major, meta }: Props) {
  const { mapping } = occupation;
  const demand = mapping.demand;
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const [range, setRange] = useState<'recent' | 'all'>('recent');
  const [hover, setHover] = useState<number | null>(null);
  const [showCompare, setShowCompare] = useState(demand.mode === 'unit_unpublished');

  // National line end label: HTML over the chart (like the hero's end values), so it keeps
  // its size when the SVG scales down on narrow screens. Drawn only when the dashed
  // major-group line is on screen too: that is when two thin grey lines can be confused.
  // With two lines, weight and colour already tell them apart, and the main line runs to
  // the end where a label would sit on it (measured at 390px, 2026-12-22). It sits on the
  // side away from the other lines; if it then touches the main line or its end
  // marker/label it flips once, and if it touches both ways it is not drawn (the legend
  // still names the line). The state is exposed as data-nat-label for checking.
  const natRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<SVGGElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [natFlip, setNatFlip] = useState(false);
  const [natClash, setNatClash] = useState(false);
  const [resizeTick, setResizeTick] = useState(0);
  const natKey = `${occupation.code}|${range}|${showCompare}|${view}|${resizeTick}`;
  useLayoutEffect(() => {
    setNatFlip(false);
    setNatClash(false);
  }, [natKey]);
  useEffect(() => {
    const on = () => setResizeTick((t) => t + 1);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  useLayoutEffect(() => {
    const a = natRef.current?.getBoundingClientRect();
    if (!a || natClash) return;
    const b = endRef.current?.getBoundingClientRect();
    const hitsEnd = !!b && a.left < b.right + 2 && b.left < a.right + 2 && a.top < b.bottom + 2 && b.top < a.bottom + 2;
    // the main line itself must not run through the label either
    const hitsLine = [...(svgRef.current?.querySelectorAll<SVGPathElement>('path[data-line="primary"]') ?? [])].some((p) => {
      const m = p.getScreenCTM();
      if (!m) return false;
      const len = p.getTotalLength();
      for (let s = 0; s <= len; s += 3) {
        const pt = p.getPointAtLength(s);
        const X = m.a * pt.x + m.c * pt.y + m.e;
        const Y = m.b * pt.x + m.d * pt.y + m.f;
        if (X > a.left - 2 && X < a.right + 2 && Y > a.top - 2 && Y < a.bottom + 2) return true;
      }
      return false;
    });
    if (!hitsEnd && !hitsLine) return;
    if (!natFlip) setNatFlip(true);
    else setNatClash(true);
  });

  const majorGroup = demand.major && major ? major.groups[demand.major.code] : null;
  const ownSeries = demand.mode === 'unit' || demand.mode === 'unit_unpublished';

  const rows: Row[] = useMemo(() => {
    const majorBy = new Map((majorGroup?.series ?? []).map((p) => [p.quarter, p.yoy_pct]));
    const nationalBy = new Map((major?.national_total.series ?? []).map((p) => [p.quarter, p.yoy_pct]));
    if (ownSeries && unit) {
      return unit.series.map((p) => ({
        quarter: p.quarter,
        primary: p.annual_pct_change,
        compare: majorBy.get(p.quarter) ?? null,
        national: nationalBy.get(p.quarter) ?? null,
      }));
    }
    if (majorGroup) {
      // drop the leading base quarters that have no year-earlier figure
      const s = majorGroup.series;
      const first = s.findIndex((p) => p.yoy_pct !== null);
      return s.slice(Math.max(0, first)).map((p) => ({
        quarter: p.quarter,
        primary: p.yoy_pct,
        compare: null,
        national: nationalBy.get(p.quarter) ?? null,
      }));
    }
    return [];
  }, [ownSeries, unit, majorGroup, major]);

  const asOfTable = ownSeries ? 'fact_occupation_annual_change' : 'fact_vacancy_index_quarterly';
  const asOf = meta.data_as_of[asOfTable]?.quarter;

  const title = ownSeries && unit
    ? `ANZSCO ${unit.anzsco_code} ${unit.anzsco_title}`
    : demand.major
      ? `${demand.major.name} — whole ANZSCO major group ${demand.major.code} (${demand.major.anzsco_unit_groups} unit groups combined)`
      : null;

  const header = (
    <>
      {demand.banner && (
        <p className="demand-banner" role="note">
          {demand.banner}
        </p>
      )}
      {title && <h3 className="demand-title">{title}</h3>}
      {title && (
        // Meaning first, then where the figure comes from. Two kinds of annual change
        // reach this chart: MBIE publishes it for unit groups, and we calculate it from
        // MBIE's index for major groups (MBIE publishes no annual change for those).
        <p className="demand-sub">
          {ownSeries
            ? 'How much more or less this group was advertised online than in the same quarter a year earlier, as published by MBIE.'
            : demand.mode === 'unit_sparse'
              ? "MBIE has published figures for this occupation's own group in only a few quarters, so this shows the whole major group instead: how much more or less it was advertised than a year earlier, calculated by us from MBIE's index for that group."
              : "MBIE does not publish figures for this occupation's own group, so this shows the whole major group instead: how much more or less it was advertised than a year earlier, calculated by us from MBIE's index for that group."}{' '}
          {major && demand.mode !== 'none' && (
            <>
              The thin light line is all job ads in New Zealand, for reference: their change from a year earlier,
              calculated by us from MBIE's national total index
              {ownSeries ? ', unlike the dark line, which is MBIE’s own published figure' : ''}.{' '}
            </>
          )}
          <span className="mono">Data to {quarterLabel(asOf)}.</span>
        </p>
      )}
      <MappingPanel occupation={occupation} />
    </>
  );

  if (demand.mode === 'none' || rows.length === 0) {
    return <div className="demand-block">{header}</div>;
  }

  // ---- window ----
  const lastOwn = (() => {
    for (let i = rows.length - 1; i >= 0; i--) if (rows[i].primary !== null) return i;
    return -1;
  })();
  const startIdx =
    range === 'all' ? 0 : Math.max(0, Math.min(rows.length - RECENT, lastOwn - 8));
  const vis = rows.slice(startIdx);
  const lastVis = lastOwn - startIdx;

  // ---- geometry ----
  const plotW = 820;
  const topY = 16;
  const bottomY = 250;
  const useCompare = showCompare && ownSeries;
  const useNational = rows.some((r) => r.national !== null);
  const vals = vis
    .flatMap((r) => [r.primary, useCompare ? r.compare : null, useNational ? r.national : null])
    .filter((v): v is number => v !== null);
  // fitted to the visible data, always with the 0 line, never cutting a point off
  const { min: yMin, max: yMax, ticks } = fitAxis(vals);
  const x = (i: number) => (vis.length <= 1 ? plotW / 2 : (i / (vis.length - 1)) * plotW);
  const y = (v: number) => bottomY - ((v - yMin) / Math.max(1e-9, yMax - yMin)) * (bottomY - topY);

  const segments = (key: 'primary' | 'compare' | 'national') => {
    const segs: { d: string; isolated: [number, number] | null }[] = [];
    let cur: [number, number][] = [];
    const flush = () => {
      if (cur.length === 1) segs.push({ d: '', isolated: cur[0] });
      else if (cur.length > 1) segs.push({ d: 'M' + cur.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' L'), isolated: null });
      cur = [];
    };
    vis.forEach((r, i) => {
      const v = r[key];
      if (v === null) flush(); // break: never draw across an unpublished quarter
      else cur.push([x(i), y(v)]);
    });
    flush();
    return segs;
  };

  const primarySegs = segments('primary');
  const compareSegs = useCompare ? segments('compare') : [];
  const nationalSegs = useNational ? segments('national') : [];
  const active = hover !== null ? vis[hover] : null;
  const endRow = lastVis >= 0 ? vis[lastVis] : null;
  const endsEarly = ownSeries && endRow !== null && lastVis < vis.length - 1;
  const primaryName = ownSeries && unit
    ? `ANZSCO ${unit.anzsco_code} (published by MBIE)`
    : `${demand.major?.name ?? ''} (whole major group, calculated by us from MBIE's index)`;
  const compareName = demand.major ? `${demand.major.name} (whole major group, calculated by us from MBIE's index)` : '';
  const nationalName = "All job ads, New Zealand (calculated by us from MBIE's national total index)";
  const primaryShort = ownSeries && unit ? `ANZSCO ${unit.anzsco_code}` : demand.major?.name ?? '';

  // where the national line ends in the visible window, and which side its label goes
  const natEnd = (() => {
    if (!useNational || !useCompare) return null;
    for (let i = vis.length - 1; i >= 0; i--) {
      const v = vis[i].national;
      if (v === null) continue;
      const others = [vis[i].primary, useCompare ? vis[i].compare : null].filter((o): o is number => o !== null);
      const nearest = others.sort((p, q) => Math.abs(p - v) - Math.abs(q - v))[0];
      let above = nearest === undefined ? true : nearest < v;
      const py = y(v);
      if (py < topY + 30) above = false; // no room above the top of the plot
      if (py > bottomY - 30) above = true;
      if (natFlip) above = !above;
      // SVG user units -> % of the viewBox (-56 -10 940 300)
      return { v, left: ((x(i) + 56) / 940) * 100, top: ((py + 10) / 300) * 100, above };
    }
    return null;
  })();
  const natState = !natEnd ? 'none' : natClash ? 'hidden-clash' : `${natEnd.above ? 'above' : 'below'}${natFlip ? '-flipped' : ''}`;

  return (
    <div className="demand-block" data-nat-label={natState}>
      {header}

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px 12px', marginTop: '14px' }}>
        <div className="mono num" style={{ fontSize: '13px', color: 'var(--ink-2)', minHeight: '1.4em' }} aria-live="polite">
          {active
            ? `${quarterLabel(active.quarter)}: ${primaryShort} ${active.primary === null ? 'no figure published' : formatSignedPct(active.primary)}${
                useCompare ? ` · ${demand.major?.name} ${formatSignedPct(active.compare)}` : ''
              }${useNational ? ` · All NZ ${formatSignedPct(active.national)}` : ''}`
            : 'Hover the chart to read a quarter'}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          {ownSeries && demand.major && (
            <label style={{ fontSize: '13px', color: 'var(--ink-3)', display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
              <input type="checkbox" checked={showCompare} onChange={(e) => setShowCompare(e.target.checked)} />
              Compare with the whole major group (calculated by us from MBIE's index)
            </label>
          )}
          <div className="g-tabs" role="group" aria-label="Time range">
            <button type="button" className={`g-tab ${range === 'recent' ? 'on' : ''}`} onClick={() => setRange('recent')}>
              Recent
            </button>
            <button type="button" className={`g-tab ${range === 'all' ? 'on' : ''}`} onClick={() => setRange('all')}>
              All since {rows[0].quarter.slice(0, 4)}
            </button>
          </div>
          <div className="g-tabs" role="tablist" aria-label="Demand view">
            <button type="button" role="tab" aria-selected={view === 'chart'} className={`g-tab ${view === 'chart' ? 'on' : ''}`} onClick={() => setView('chart')}>
              Chart
            </button>
            <button type="button" role="tab" aria-selected={view === 'table'} className={`g-tab ${view === 'table' ? 'on' : ''}`} onClick={() => setView('table')}>
              Table
            </button>
          </div>
        </div>
      </div>

      <div className="chart-card" style={{ marginTop: '12px' }}>
        {view === 'chart' ? (
          <div className="chart-scroll">
            <div style={{ position: 'relative' }}>
            <svg
              ref={svgRef}
              viewBox="-56 -10 940 300"
              style={{ width: '100%', height: 'auto', display: 'block', cursor: 'crosshair' }}
              role="img"
              aria-label={`${title}: annual percentage change by quarter.${
                endRow ? ` Last published ${quarterLabel(endRow.quarter)}, ${formatSignedPct(endRow.primary)}.` : ''
              }${useNational ? ` Reference line: ${nationalName}.` : ''}`}
              onMouseLeave={() => setHover(null)}
            >
              {ticks.map((t) => (
                <g key={t}>
                  <line x1={0} y1={y(t)} x2={plotW} y2={y(t)} stroke={t === 0 ? '#0B2545' : '#E2E8F0'} strokeWidth={t === 0 ? 1.5 : 1} />
                  <text x={-10} y={y(t) + 4} textAnchor="end" style={{ fontFamily: 'var(--font-mono)' }} fontSize="12" fill={t === 0 ? '#0B2545' : '#64748B'}>
                    {t > 0 ? `+${t}%` : `${t}%`}
                  </text>
                </g>
              ))}

              {vis.map((r, i) =>
                r.quarter.endsWith('Q1') ? (
                  <text key={r.quarter} x={x(i)} y={272} textAnchor="middle" style={{ fontFamily: 'var(--font-mono)' }} fontSize="12" fill="#64748B">
                    {r.quarter.slice(0, 4)}
                  </text>
                ) : null
              )}

              {/* reference: all job ads nationally; thinnest and lightest, solid, drawn first (underneath) */}
              {nationalSegs.map((s, k) =>
                s.isolated ? (
                  <circle key={`n${k}`} cx={s.isolated[0]} cy={s.isolated[1]} r={1.8} fill={NATIONAL_STROKE} />
                ) : (
                  <path key={`n${k}`} d={s.d} fill="none" stroke={NATIONAL_STROKE} strokeWidth={NATIONAL_W} strokeLinejoin="round" />
                )
              )}

              {/* secondary comparison: thin, grey, dashed */}
              {compareSegs.map((s, k) =>
                s.isolated ? (
                  <circle key={`c${k}`} cx={s.isolated[0]} cy={s.isolated[1]} r={2} fill="#94A3B8" />
                ) : (
                  <path key={`c${k}`} d={s.d} fill="none" stroke="#94A3B8" strokeWidth={1.4} strokeDasharray="4 3" />
                )
              )}

              {primarySegs.map((s, k) =>
                s.isolated ? (
                  <circle key={`p${k}`} cx={s.isolated[0]} cy={s.isolated[1]} r={3} fill="#0B2545" />
                ) : (
                  <path key={`p${k}`} data-line="primary" d={s.d} fill="none" stroke="#0B2545" strokeWidth={2.4} strokeLinejoin="round" />
                )
              )}

              {endRow && endRow.primary !== null && (
                <g ref={endRef}>
                  <circle cx={x(lastVis)} cy={y(endRow.primary)} r={5} fill="#FFFFFF" stroke="#0B2545" strokeWidth={2.5} />
                  <text
                    // latest quarter: label in the right margin; earlier end: beside the marker
                    x={x(lastVis) + (!endsEarly ? 9 : lastVis > vis.length * 0.7 ? -10 : 10)}
                    y={y(endRow.primary) + (!endsEarly ? 4 : -12)}
                    textAnchor={!endsEarly || lastVis <= vis.length * 0.7 ? 'start' : 'end'}
                    style={{ fontFamily: 'var(--font-mono)' }}
                    fontSize="13"
                    fontWeight="600"
                    fill="#0B2545"
                    stroke="#F8FAFC"
                    strokeWidth={4}
                    paintOrder="stroke"
                  >
                    {endsEarly ? `Last published ${quarterLabel(endRow.quarter)}: ` : ''}
                    {formatSignedPct(endRow.primary)}
                  </text>
                </g>
              )}

              {hover !== null && (
                <line x1={x(hover)} y1={topY} x2={x(hover)} y2={bottomY} stroke="#0B2545" strokeWidth={1} strokeDasharray="3 3" />
              )}

              {vis.map((r, i) => (
                <rect
                  key={r.quarter}
                  x={x(i) - plotW / (vis.length * 2)}
                  y={topY}
                  width={plotW / vis.length}
                  height={bottomY - topY + 12}
                  fill="transparent"
                  onMouseEnter={() => setHover(i)}
                />
              ))}
            </svg>
            {natEnd && !natClash && (
              <div
                ref={natRef}
                className="demand-natlabel mono num"
                aria-hidden="true"
                style={{
                  left: `${natEnd.left}%`,
                  top: `${natEnd.top}%`,
                  transform: `translate(-100%, ${natEnd.above ? 'calc(-100% - 5px)' : '5px'})`,
                }}
              >
                All NZ {formatSignedPct(natEnd.v)}
              </div>
            )}
            </div>
            {(useCompare || useNational) && (
              <div className="mono" style={{ fontSize: '12.5px', color: 'var(--ink-3)', display: 'flex', gap: '6px 16px', flexWrap: 'wrap', marginTop: '6px' }}>
                <span><span style={{ display: 'inline-block', width: 18, borderTop: '2.4px solid #0B2545', verticalAlign: 'middle' }} /> {primaryName}</span>
                {useCompare && (
                  <span><span style={{ display: 'inline-block', width: 18, borderTop: '1.4px dashed #94A3B8', verticalAlign: 'middle' }} /> {compareName}</span>
                )}
                {useNational && (
                  <span><span style={{ display: 'inline-block', width: 18, borderTop: `${NATIONAL_W}px solid ${NATIONAL_STROKE}`, verticalAlign: 'middle' }} /> {nationalName}</span>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="chart-scroll">
            <table className="g-table">
              <thead>
                <tr>
                  <th>Quarter</th>
                  <th>{primaryName}</th>
                  {useCompare && <th>{compareName}</th>}
                  {useNational && <th>{nationalName}</th>}
                </tr>
              </thead>
              <tbody>
                {[...vis].reverse().map((r) => (
                  <tr key={r.quarter}>
                    <td className="num">{quarterLabel(r.quarter)}</td>
                    <td className="num" style={{ color: r.primary === null ? 'var(--ink-4)' : undefined }}>
                      {r.primary === null ? 'No figure published' : formatSignedPct(r.primary)}
                    </td>
                    {useCompare && <td className="num">{formatSignedPct(r.compare)}</td>}
                    {useNational && <td className="num">{formatSignedPct(r.national)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
