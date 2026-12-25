import { useLayoutEffect, useMemo, useRef, useState } from 'react';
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

// Comparison page only (pages/ComparePage.tsx). Without it the chart behaves exactly as on
// the detail page. Two charts side by side must be read on the same axes, so the page passes
// one quarter axis for both (`axis`), the first quarter of the shared Recent window (`from`),
// the other chart's visible values to fit the y axis to (`extraY`), and one range toggle.
// `shared`: the chart is drawn once for two occupations on one series; their banners and
// mapping panels are shown by the page, one per occupation, so they are left out here and the
// subtitle says "the major group" instead of "this occupation's own group".
export type CompareOpts = {
  range: 'recent' | 'all';
  onRange: (r: 'recent' | 'all') => void;
  axis: string[];
  from: string;
  extraY: number[];
  shared?: boolean;
};

type Props = {
  occupation: OccupationDetail;
  unit: UnitDemand | null;
  major: MajorDemand | null;
  meta: Meta;
  compare?: CompareOpts;
};

export type Row = { quarter: string; primary: number | null; compare: number | null; national: number | null };

// Line hierarchy, the same at every width (all in real pixels, nothing is scaled):
// main line darkest and thickest; the optional major-group line dashed and mid-grey;
// the national reference line solid, lightest and thinnest.
const PRIMARY_W = 2.5;
const COMPARE_STROKE = '#7A8799';
const COMPARE_W = 1.5;
const COMPARE_DASH = '5 4';
const NATIONAL_STROKE = '#BAC4D0';
const NATIONAL_W = 1.25;
const AXIS_TEXT = '#64748B'; // text contrast on --fog
const FS_AXIS = 12; // the site's floor; axis ticks, years, the national label
const FS_END = 13; // main line's end value: the loudest text in the chart

const RECENT = 20; // default window: five years of quarters

// The rows this occupation's chart plots: its own group's series (unit modes) or the whole
// major group's (major modes), with the national reference beside it. [] in mode none.
export function demandRows(occupation: OccupationDetail, unit: UnitDemand | null, major: MajorDemand | null): Row[] {
  const demand = occupation.mapping.demand;
  const majorGroup = demand.major && major ? major.groups[demand.major.code] : null;
  const ownSeries = demand.mode === 'unit' || demand.mode === 'unit_unpublished';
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
}

// Index of the first quarter of the Recent window: five years, or eight quarters before an
// early end (unit_unpublished) so the end is not at the left edge.
export function recentStart(rows: Row[]): number {
  let lastOwn = -1;
  for (let i = rows.length - 1; i >= 0; i--) if (rows[i].primary !== null) { lastOwn = i; break; }
  return Math.max(0, Math.min(rows.length - RECENT, lastOwn - 8));
}

export function DemandChart({ occupation, unit, major, meta, compare: cmpOpts }: Props) {
  const { mapping } = occupation;
  const demand = mapping.demand;
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const [ownRange, setOwnRange] = useState<'recent' | 'all'>('recent');
  const range = cmpOpts ? cmpOpts.range : ownRange;
  const setRange = cmpOpts ? cmpOpts.onRange : setOwnRange;
  const shared = !!cmpOpts?.shared;
  const [hover, setHover] = useState<number | null>(null);
  const [showCompare, setShowCompare] = useState(demand.mode === 'unit_unpublished');

  // The chart is drawn in real pixels: the SVG's user units are the measured width of
  // its box, so 12px text is 12px on a 390px phone too, and line weights do not shrink.
  // (Before 2026-12-22 a fixed 940-unit viewBox was scaled to fit, and at 390px every
  // label in it came out at about 4px.)
  const boxRef = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState(0);
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => setBoxW(Math.round(el.getBoundingClientRect().width));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [view]);

  const majorGroup = demand.major && major ? major.groups[demand.major.code] : null;
  const ownSeries = demand.mode === 'unit' || demand.mode === 'unit_unpublished';

  const rows: Row[] = useMemo(() => {
    const own = demandRows(occupation, unit, major);
    if (!cmpOpts || own.length === 0) return own;
    // comparison page: both charts on one quarter axis; a quarter this series does not
    // cover is a gap (null), never a value
    const by = new Map(own.map((r) => [r.quarter, r]));
    const nationalBy = new Map((major?.national_total.series ?? []).map((p) => [p.quarter, p.yoy_pct]));
    return cmpOpts.axis.map((q) => by.get(q) ?? { quarter: q, primary: null, compare: null, national: nationalBy.get(q) ?? null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [occupation, unit, major, cmpOpts?.axis]);

  const asOfTable = ownSeries ? 'fact_occupation_annual_change' : 'fact_vacancy_index_quarterly';
  const asOf = meta.data_as_of[asOfTable]?.quarter;

  const title = ownSeries && unit
    ? `ANZSCO ${unit.anzsco_code} ${unit.anzsco_title}`
    : demand.major
      ? `${demand.major.name} — whole ANZSCO major group ${demand.major.code} (${demand.major.anzsco_unit_groups} unit groups combined)`
      : null;

  const header = (
    <>
      {demand.banner && !shared && (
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
            : shared
              ? "The whole major group: how much more or less it was advertised than a year earlier, calculated by us from MBIE's index for that group."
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
      {!shared && <MappingPanel occupation={occupation} />}
    </>
  );

  if (demand.mode === 'none' || rows.length === 0) {
    // no chart: on the compare page the head is still one element (one subgrid row)
    return <div className="demand-block">{cmpOpts ? <div className="demand-head">{header}</div> : header}</div>;
  }

  // ---- window ----
  const lastOwn = (() => {
    for (let i = rows.length - 1; i >= 0; i--) if (rows[i].primary !== null) return i;
    return -1;
  })();
  const startIdx =
    range === 'all'
      ? 0
      : cmpOpts
        ? Math.max(0, rows.findIndex((r) => r.quarter === cmpOpts.from))
        : Math.max(0, Math.min(rows.length - RECENT, lastOwn - 8));
  const vis = rows.slice(startIdx);
  const lastVis = lastOwn - startIdx;

  // ---- geometry, in real pixels (see boxRef) ----
  const W = boxW || 760; // before the first measurement
  const narrow = W < 560;
  // JetBrains Mono advances 0.6em per character, so label widths can be computed, not measured
  const textW = (t: string, size: number) => t.length * size * 0.6;
  const useCompare = showCompare && ownSeries;
  const useNational = rows.some((r) => r.national !== null);
  const vals = vis
    .flatMap((r) => [r.primary, useCompare ? r.compare : null, useNational ? r.national : null])
    .filter((v): v is number => v !== null)
    .concat(cmpOpts?.extraY ?? []);
  // fitted to the visible data, always with the 0 line, never cutting a point off
  const { min: yMin, max: yMax, ticks } = fitAxis(vals, narrow ? 4 : 5);
  const tickLabel = (t: number) => (t > 0 ? `+${t}%` : `${t}%`);
  const endRow = lastVis >= 0 ? vis[lastVis] : null;
  const endsEarly = ownSeries && endRow !== null && lastVis < vis.length - 1;
  const endValue = endRow && endRow.primary !== null ? formatSignedPct(endRow.primary) : '';

  // left margin fits the widest tick label; right margin fits the main line's end value
  // when that sits at the latest quarter (an earlier end is labelled inside the plot)
  const mL = Math.ceil(Math.max(...ticks.map((t) => textW(tickLabel(t), FS_AXIS)))) + 10;
  const mR = endValue && !endsEarly ? Math.ceil(textW(endValue, FS_END)) + 14 : 10;
  // "All since …" with an early end: so many quarters that the main line fills the plot and
  // there is nowhere beside the marker its label could sit, so the label gets its own strip
  // above the plot, with a leader down to the marker (measured 2026-12-22: at 390px the main
  // line ran through the label in 80 of 108 such charts otherwise).
  const stripEnd = endsEarly && range === 'all';
  const H = (narrow ? 250 : 290) + (stripEnd ? 24 : 0);
  const topY = stripEnd ? 40 : 16;
  const bottomY = H - 30;
  const plotW = Math.max(120, W - mL - mR);
  const x = (i: number) => (vis.length <= 1 ? plotW / 2 : (i / (vis.length - 1)) * plotW);
  const y = (v: number) => bottomY - ((v - yMin) / Math.max(1e-9, yMax - yMin)) * (bottomY - topY);

  const segments = (key: 'primary' | 'compare' | 'national') => {
    const segs: { d: string; pts: [number, number][]; isolated: [number, number] | null }[] = [];
    let cur: [number, number][] = [];
    const flush = () => {
      if (cur.length === 1) segs.push({ d: '', pts: cur, isolated: cur[0] });
      else if (cur.length > 1) segs.push({ d: 'M' + cur.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' L'), pts: cur, isolated: null });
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
  const primaryName = ownSeries && unit
    ? `ANZSCO ${unit.anzsco_code} (published by MBIE)`
    : `${demand.major?.name ?? ''} (whole major group, calculated by us from MBIE's index)`;
  const compareName = demand.major ? `${demand.major.name} (whole major group, calculated by us from MBIE's index)` : '';
  const nationalName = "All job ads, New Zealand (calculated by us from MBIE's national total index)";
  const primaryShort = ownSeries && unit ? `ANZSCO ${unit.anzsco_code}` : demand.major?.name ?? '';

  // x axis: one year label per Q1, thinned to every 2nd/5th/10th year when they would touch
  const perYear = vis.length > 1 ? (plotW / (vis.length - 1)) * 4 : plotW;
  const yearStep = [1, 2, 5, 10].find((s) => perYear * s >= textW('2020', FS_AXIS) + 14) ?? 10;

  type Box = { x0: number; y0: number; x1: number; y1: number };
  const clampX = (left: number, w: number) => Math.min(Math.max(left, -mL + 2), plotW + mR - 2 - w);

  const overlaps = (b: Box, a: Box, pad = 2) => b.x0 < a.x1 + pad && a.x0 < b.x1 + pad && b.y0 < a.y1 + pad && a.y0 < b.y1 + pad;
  const inPlot = (b: Box) => b.y0 >= 0 && b.y1 <= H && b.x0 >= -mL && b.x1 <= plotW + mR;
  // does a drawn line (sampled every 2px) pass through the box?
  const lineHits = (segs: { pts: [number, number][] }[], b: Box) => {
    const inside = (X: number, Y: number) => X > b.x0 - 3 && X < b.x1 + 3 && Y > b.y0 - 3 && Y < b.y1 + 3;
    return segs.some((s) =>
      s.pts.some(([X, Y], k) => {
        if (k === 0) return inside(X, Y);
        const [X0, Y0] = s.pts[k - 1];
        const n = Math.max(1, Math.ceil(Math.hypot(X - X0, Y - Y0) / 2));
        for (let j = 0; j <= n; j++) if (inside(X0 + ((X - X0) * j) / n, Y0 + ((Y - Y0) * j) / n)) return true;
        return false;
      })
    );
  };
  const markerBox: Box | null =
    endRow && endRow.primary !== null
      ? { x0: x(lastVis) - 7, y0: y(endRow.primary) - 7, x1: x(lastVis) + 7, y1: y(endRow.primary) + 7 }
      : null;

  // main line's end: marker, plus its value. At the latest quarter the value sits in the right
  // margin. An earlier end also says when it was, beside the marker, wherever the main line
  // does not run through it (narrow: stacked on three lines so it fits in the blank after the end),
  // or in the strip above the plot (stripEnd).
  const endLabel = (() => {
    if (!endRow || endRow.primary === null) return null;
    const mx = x(lastVis);
    const my = y(endRow.primary);
    if (!endsEarly) {
      const w = textW(endValue, FS_END);
      return { lines: [{ t: endValue, size: FS_END }], left: mx + 9, firstBaseline: my + 4.5, leader: false, box: { x0: mx + 9, y0: my - 9, x1: mx + 9 + w, y1: my + 6 } };
    }
    const q = quarterLabel(endRow.quarter);
    // inline: continues the row before it
    type Part = { t: string; size: number; inline?: boolean };
    const oneRow: Part[] = [{ t: `Last published ${q}: ${endValue}`, size: FS_END }];
    const stacked: Part[] = [{ t: 'Last published', size: FS_AXIS }, { t: q, size: FS_AXIS }, { t: endValue, size: FS_END }];
    const strip: Part[] = [{ t: `Last published ${q}: `, size: FS_AXIS }, { t: endValue, size: FS_END, inline: true }];
    const layout = (lines: Part[]) => {
      const rowW: number[] = [];
      for (const l of lines) {
        if (l.inline && rowW.length) rowW[rowW.length - 1] += textW(l.t, l.size);
        else rowW.push(textW(l.t, l.size));
      }
      const w = Math.max(...rowW);
      const h = rowW.length * 15;
      const place = (left: number, top: number) => ({ lines, left, firstBaseline: top + 11.5, leader: stripEnd, box: { x0: left, y0: top, x1: left + w, y1: top + h } });
      return { w, h, place };
    };
    if (stripEnd) {
      const { w, place } = layout(strip);
      return place(clampX(mx - w / 2, w), 6);
    }
    // right of the marker first (the blank after the end), then left or centred, stepping
    // away from the marker until the main line no longer runs through it; wide screens try
    // one row first, then the stacked form
    const candidates: ReturnType<ReturnType<typeof layout>['place']>[] = [];
    for (const lines of narrow ? [stacked] : [oneRow, stacked]) {
      const { w, h, place } = layout(lines);
      candidates.push(place(mx + 12, my - h / 2), place(mx + 12, my - h - 4), place(mx + 12, my + 4));
      for (const dy of [0, 16, 32, 48, 64, 80]) {
        candidates.push(
          place(mx - 12 - w, my - h - 6 - dy),
          place(mx - 12 - w, my + 6 + dy),
          place(clampX(mx - w / 2, w), my - h - 10 - dy),
          place(clampX(mx - w / 2, w), my + 10 + dy)
        );
      }
    }
    return candidates.find((c) => inPlot(c.box) && !lineHits(primarySegs, c.box)) ?? candidates.find((c) => inPlot(c.box)) ?? candidates[0];
  })();

  // National line end label, "All NZ ±x%", 12px and quieter than the main end value.
  // Drawn only when the main line ends before the latest quarter (unit_unpublished), with
  // or without the major-group line: then the national line runs on alone into the blank
  // after the main line's end and the label says what it is. When the main line runs to the
  // latest quarter, its end marker and value sit exactly where this label would go: measured
  // over every occupation on 2026-12-22, it had no room in 651 of 676 such charts at 390px,
  // two lines or three, so it is not drawn there at all (the legend names the line).
  // Placed at the end of the national line, on the side away from the nearest other line.
  // It must never touch the main line, its end marker or its end label: if the preferred side
  // does, it tries the other, and if both do it is not drawn (the legend still names the line).
  // It tries to keep off the dashed major-group line too, but may cross it (it is haloed).
  // Its state is exposed as data-nat-label for checking.
  const natLabel = (() => {
    if (!useNational || !endsEarly) return null;
    for (let i = vis.length - 1; i >= 0; i--) {
      const v = vis[i].national;
      if (v === null) continue;
      const t = `All NZ ${formatSignedPct(v)}`;
      const w = textW(t, FS_AXIS);
      const px = x(i);
      const py = y(v);
      const others = [vis[i].primary, useCompare ? vis[i].compare : null].filter((o): o is number => o !== null);
      const nearest = others.sort((p, q) => Math.abs(p - v) - Math.abs(q - v))[0];
      const prefAbove = nearest === undefined ? true : nearest < v;
      const left = clampX(px - 2 - w, w);
      const boxFor = (above: boolean): Box =>
        above ? { x0: left, y0: py - 18, x1: left + w, y1: py - 5 } : { x0: left, y0: py + 5, x1: left + w, y1: py + 18 };
      const leaderBox: Box | null =
        endLabel?.leader && markerBox ? { x0: markerBox.x0 + 5, y0: endLabel.box.y1, x1: markerBox.x1 - 5, y1: markerBox.y0 } : null;
      const hard = (b: Box) =>
        !inPlot(b) ||
        [endLabel?.box, markerBox, leaderBox].some((a) => !!a && overlaps(b, a)) ||
        lineHits(primarySegs, b);
      const sides = [prefAbove, !prefAbove].filter((above) => !hard(boxFor(above)));
      if (sides.length === 0) return { t, left, baseline: 0, state: 'hidden-clash' };
      const above = sides.find((s) => !lineHits(compareSegs, boxFor(s))) ?? sides[0];
      const b = boxFor(above);
      return { t, left, baseline: b.y1 - 2.5, state: `${above ? 'above' : 'below'}${above === prefAbove ? '' : '-flipped'}` };
    }
    return null;
  })();
  const natState = natLabel ? natLabel.state : 'none';

  return (
    <div className="demand-block" data-nat-label={natState}>
      {/* Compare page: everything above the chart in one element, so the page can put both
          sides' heads in one grid row (subgrid) and start both charts level, however many
          lines each head has. Without compare the output is as before (no wrapper). */}
      {(() => {
        const head = (
          <>
            {header}

            <div className="demand-controls" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px 12px' }}>
              {/* The quarter under the pointer; empty until then (no "hover here" hint: CLAUDE.md
            文字四类). Min height = one line of its text, so the layout does not move on hover. */}
        <div className="mono num" style={{ fontSize: '13px', color: 'var(--ink-2)', minHeight: '1.6em' }} aria-live="polite">
                {active
                  ? `${quarterLabel(active.quarter)}: ${primaryShort} ${active.primary === null ? 'no figure published' : formatSignedPct(active.primary)}${
                      useCompare ? ` · ${demand.major?.name} ${formatSignedPct(active.compare)}` : ''
                    }${useNational ? ` · All NZ ${formatSignedPct(active.national)}` : ''}`
                  : ''}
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
          </>
        );
        return cmpOpts ? <div className="demand-head">{head}</div> : head;
      })()}

      <div className="chart-card" style={{ marginTop: '12px' }}>
        {view === 'chart' ? (
          <div className="chart-scroll">
            <div ref={boxRef}>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              width={W}
              height={H}
              style={{ width: '100%', height: 'auto', display: 'block', cursor: 'crosshair' }}
              role="img"
              aria-label={`${title}: annual percentage change by quarter.${
                endRow ? ` Last published ${quarterLabel(endRow.quarter)}, ${formatSignedPct(endRow.primary)}.` : ''
              }${useNational ? ` Reference line: ${nationalName}.` : ''}`}
              onMouseLeave={() => setHover(null)}
            >
              <g transform={`translate(${mL},0)`}>
              {ticks.map((t) => (
                <g key={t}>
                  <line x1={0} y1={y(t)} x2={plotW} y2={y(t)} stroke={t === 0 ? '#0B2545' : '#E2E8F0'} strokeWidth={t === 0 ? 1.5 : 1} />
                  <text x={-8} y={y(t) + 4} textAnchor="end" style={{ fontFamily: 'var(--font-mono)' }} fontSize={FS_AXIS} fill={t === 0 ? '#0B2545' : AXIS_TEXT}>
                    {tickLabel(t)}
                  </text>
                </g>
              ))}

              {vis.map((r, i) => {
                if (!r.quarter.endsWith('Q1') || Number(r.quarter.slice(0, 4)) % yearStep !== 0) return null;
                const half = textW('2020', FS_AXIS) / 2;
                return (
                  <text key={r.quarter} x={clampX(x(i) - half, half * 2) + half} y={bottomY + 22} textAnchor="middle" style={{ fontFamily: 'var(--font-mono)' }} fontSize={FS_AXIS} fill={AXIS_TEXT}>
                    {r.quarter.slice(0, 4)}
                  </text>
                );
              })}

              {/* reference: all job ads nationally; thinnest and lightest, solid, drawn first (underneath) */}
              {nationalSegs.map((s, k) =>
                s.isolated ? (
                  <circle key={`n${k}`} cx={s.isolated[0]} cy={s.isolated[1]} r={1.8} fill={NATIONAL_STROKE} />
                ) : (
                  <path key={`n${k}`} d={s.d} fill="none" stroke={NATIONAL_STROKE} strokeWidth={NATIONAL_W} strokeLinejoin="round" />
                )
              )}

              {/* secondary comparison: darker than the national line but thinner than the main one, dashed */}
              {compareSegs.map((s, k) =>
                s.isolated ? (
                  <circle key={`c${k}`} cx={s.isolated[0]} cy={s.isolated[1]} r={2} fill={COMPARE_STROKE} />
                ) : (
                  <path key={`c${k}`} d={s.d} fill="none" stroke={COMPARE_STROKE} strokeWidth={COMPARE_W} strokeDasharray={COMPARE_DASH} />
                )
              )}

              {primarySegs.map((s, k) =>
                s.isolated ? (
                  <circle key={`p${k}`} cx={s.isolated[0]} cy={s.isolated[1]} r={3} fill="#0B2545" />
                ) : (
                  <path key={`p${k}`} data-line="primary" d={s.d} fill="none" stroke="#0B2545" strokeWidth={PRIMARY_W} strokeLinejoin="round" />
                )
              )}

              {natLabel && natLabel.state !== 'hidden-clash' && (
                <text
                  x={natLabel.left}
                  y={natLabel.baseline}
                  style={{ fontFamily: 'var(--font-mono)' }}
                  fontSize={FS_AXIS}
                  fontWeight="500"
                  fill={AXIS_TEXT}
                  stroke="#F8FAFC"
                  strokeWidth={4}
                  paintOrder="stroke"
                  aria-hidden="true"
                >
                  {natLabel.t}
                </text>
              )}

              {endRow && endRow.primary !== null && endLabel && (
                <g>
                  {endLabel.leader && (
                    <line x1={x(lastVis)} y1={endLabel.box.y1 + 3} x2={x(lastVis)} y2={y(endRow.primary) - 7} stroke="#0B2545" strokeWidth={1} strokeDasharray="2 3" />
                  )}
                  <circle cx={x(lastVis)} cy={y(endRow.primary)} r={5} fill="#FFFFFF" stroke="#0B2545" strokeWidth={2.5} />
                  <text style={{ fontFamily: 'var(--font-mono)', whiteSpace: 'pre' }} fill="#0B2545" stroke="#F8FAFC" strokeWidth={4} paintOrder="stroke">
                    {(() => {
                      let row = -1;
                      return endLabel.lines.map((l, k) => {
                        if (!l.inline) row++;
                        const at = l.inline ? {} : { x: endLabel.left, y: endLabel.firstBaseline + row * 15 };
                        return (
                          <tspan key={k} {...at} fontSize={l.size} fontWeight={l.size === FS_END ? 600 : 500}>
                            {l.t}
                          </tspan>
                        );
                      });
                    })()}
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
              </g>
            </svg>
            </div>
            {(useCompare || useNational) && (
              <div className="mono" style={{ fontSize: '12.5px', color: 'var(--ink-3)', display: 'flex', gap: '6px 16px', flexWrap: 'wrap', marginTop: '6px' }}>
                <span><span style={{ display: 'inline-block', width: 18, borderTop: `${PRIMARY_W}px solid #0B2545`, verticalAlign: 'middle' }} /> {primaryName}</span>
                {useCompare && (
                  <span><span style={{ display: 'inline-block', width: 18, borderTop: `${COMPARE_W}px dashed ${COMPARE_STROKE}`, verticalAlign: 'middle' }} /> {compareName}</span>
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
