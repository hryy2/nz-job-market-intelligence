import { AXIS_MAX } from './PayByField';
import { COVERAGE_COLOUR, COVERAGE_ORDER } from './CoveragePanel';
import type { DemandMode, Meta } from '../data/api';
import type { MajorChange } from '../data/headline';

// Small hints under the four home figures (2026-12-22). Each is drawn from the very
// values its figure quotes and its analysis section draws: meta.headline (01, 02; the
// analysis page checks those against the listing with checkHeadline), majorChanges()
// (03, the function section 03's bars come from) and demandModeCounts() (07, section
// 07's bar). No axes, legends or hover: the figure's own text says what they show.
// Drawn in HTML with percentage positions, so nothing scales on narrow screens.
//
// The invariants these rely on (pay order within the axis, rho in 0..1, two groups with
// a figure) are asserted in build_data.py, so bad data never ships. Here a hint that
// cannot be drawn is simply left out: never thrown, which would blank the home page.

const pct = (v: number) => `${v}%`;

// 01: the middle 90% of pay and the median, on section 01's axis ($0 to AXIS_MAX).
export function PayMini({ pay }: { pay: Meta['headline']['pay'] }) {
  const { p05, median, p95 } = pay;
  if (!(0 <= p05 && p05 <= median && median <= p95 && p95 <= AXIS_MAX)) return null;
  const x = (v: number) => (v / AXIS_MAX) * 100;
  return (
    <span className="hm" aria-hidden="true">
      <span className="hm-pay">
      <span className="hm-pay__track" />
      <span className="hm-pay__range" style={{ left: pct(x(p05)), width: pct(x(p95) - x(p05)) }} />
      <span className="hm-pay__mid" style={{ left: pct(x(median)) }} />
    </span></span>
  );
}

// 02: where the rank correlation sits between 0 and 1.
export function RhoMini({ rho }: { rho: number }) {
  if (!(rho >= 0 && rho <= 1)) return null;
  return (
    <span className="hm" aria-hidden="true">
      <span className="hm-rho">
      <span className="hm-rho__scale">
        <span className="hm-rho__mark" style={{ left: pct(rho * 100) }} />
      </span>
      <span className="hm-rho__ends mono">
        <span>0 = no link</span>
        <span>1 = always</span>
      </span>
    </span></span>
  );
}

// 03: the eight groups' annual change, in section 03's order and on its scale rule
// (zero where the data puts it, the ±flat band always inside). Only the highest and
// lowest are coloured, and only if outside the flat band, as the figure's numbers are.
// Groups with no figure keep an empty row, as section 03 shows them with a dash.
export function ChangeMini({ changes, flatBand }: { changes: MajorChange[]; flatBand: number }) {
  const vals = changes.map((c) => c.pct).filter((v): v is number => v !== null);
  if (vals.length < 2) return null;
  const hi = Math.max(...vals);
  const lo = Math.min(...vals);
  const negMax = Math.max(flatBand, ...vals.map((v) => -v));
  const posMax = Math.max(flatBand, ...vals);
  const x = (v: number) => ((v + negMax) / (negMax + posMax)) * 100;
  return (
    <span className="hm" aria-hidden="true">
      <span className="hm-chg">
      {changes.map((c) => {
        const v = c.pct;
        const dir = v === null ? '' : Math.abs(v) < flatBand ? 'flat' : v > 0 ? 'pos' : 'neg';
        const cls = v === hi || v === lo ? dir : 'other';
        return (
          <span key={c.code} className="hm-chg__row">
            <span className="hm-chg__zero" style={{ left: pct(x(0)) }} />
            {v !== null && (
              <span className={`hm-chg__bar ${cls}`} style={{ left: pct(Math.min(x(0), x(v))), width: pct(Math.abs(x(v) - x(0))) }} />
            )}
          </span>
        );
      })}
    </span></span>
  );
}

// 07: section 07's five-part bar, same order and colours.
export function CoverageMini({ modes }: { modes: Record<DemandMode, number> }) {
  return (
    <span className="hm" aria-hidden="true">
      <span className="hm-cov">
      {COVERAGE_ORDER.map((m) =>
        modes[m] ? <span key={m} style={{ flexGrow: modes[m], background: COVERAGE_COLOUR[m], minWidth: '3px' }} /> : null
      )}
    </span></span>
  );
}
