import { COVERAGE_COLOUR, COVERAGE_ORDER } from './CoveragePanel';
import type { DemandMode } from '../data/api';
import type { MajorChange } from '../data/headline';

// Small hints under the home page's two job-ad figures (2026-12-22; the pay and training
// ones went into the pay story, 2026-12-25). Each is drawn from the very values its figure
// quotes and its analysis section draws: majorChanges() (03, the function section 03's bars
// come from) and demandModeCounts() (07, section 07's bar). No axes, legends or hover: the
// figure's own text says what they show. Drawn in HTML with percentage positions, so nothing
// scales on narrow screens.
//
// The invariants these rely on (two groups with a figure, five counts covering every
// occupation) are asserted in build_data.py, so bad data never ships. Here a hint that
// cannot be drawn is simply left out: never thrown, which would blank the home page.

const pct = (v: number) => `${v}%`;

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
