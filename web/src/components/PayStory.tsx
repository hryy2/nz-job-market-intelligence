import { useLayoutEffect, useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import { AXIS_MAX, fieldGroups, fiveNumbers, PayKey, PayRangeRows, payValue, type RangeLit, type RangeRuler } from './PayByField';
import { payByTraining } from './PayByTraining';
import { PayDisclaimer } from './PayDisclaimer';
import { spaLinkClick } from '../spaLink';
import { formatNZDCompact, formatNZDk1, inTen, type ListingEntry, type Meta } from '../data/api';
import { verifyHeadline } from '../data/headline';
import { sectionTag, type AnalysisSection } from '../pages/analysisSections';

// Home page pay story (2026-12-25): one chart that never changes, and four steps of text that
// scroll past it. A step changes only which rows are lit and which fade to grey, and, from step 3,
// which rows are drawn (by field -> by training time). The chart is analysis 01/02's own drawing
// (PayRangeRows, dense rows) on 01's axis, $0 to AXIS_MAX, for every step: pinGutter keeps the
// plot width the same for both sets of rows, so a bar in step 1 and a bar in step 4 sit on the
// same scale.
//
// Figures: the text quotes meta.headline (built by build_data.py) and the rows are drawn from
// occupations.json with 01's and 02's code; verifyHeadline checks one against the other and a
// mismatch is shown in the step, never thrown. Everything else (the highest, the occupations past
// the cut, the training step where the median goes down) is computed here from the listing.
// A step whose fact is not in the data is left out: no occupation past the cut, no step down.
//
// Two layouts. 'stacked' is the first render and what stays when scripts or scrolling cannot run
// it, or the reader asks for reduced motion: every step is shown with its own copy of the chart,
// one after another, nothing hidden. 'scroll' (set before first paint once the script runs): the
// chart is pinned (right of the text above 960px, under the masthead at 960px and below) and the
// step whose text crosses a line on screen is the one shown.

type Rows = 'field' | 'training';
type Step = {
  id: string;
  tag: string;
  rows: Rows;
  lit?: RangeLit;
  ruler?: RangeRuler; // step 4 only: a dashed line at the higher median, through the lower one
  lead: ReactNode;
  body: ReactNode;
  link: { id: AnalysisSection; text: string };
};

// How closely the ranks follow each other, in words. Never "longer training, higher pay":
// a rank correlation this size does not say that, and step 4 shows a step that goes the other way.
function looseness(rho: number): string {
  if (rho >= 0.7) return 'closely related';
  if (rho >= 0.3) return 'only loosely related';
  if (rho >= 0.1) return 'barely related';
  return 'hardly related at all';
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const joinAnd = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

const ROW_TITLE: Record<Rows, string> = {
  field: 'Tahatū pay, by field',
  training: 'Tahatū pay, by training time (upper end)',
};

export function PayStory({
  meta,
  listing,
  onNavigate,
}: {
  meta: Meta;
  listing: ListingEntry[];
  onNavigate: (hash: string) => void;
}) {
  const fields = useMemo(() => fieldGroups(listing), [listing]);
  const training = useMemo(() => payByTraining(listing), [listing]);
  const check = useMemo(() => verifyHeadline(meta, listing, training), [meta, listing, training]);
  const pay = meta.headline.pay;
  const rho = meta.headline.pay_training_rho;

  const steps: Step[] = useMemo(() => {
    const out: Step[] = [];
    const unverified = (bad: string[]) =>
      bad.length > 0 && (
        <p className="callout-terra story__alert" role="alert">
          These figures could not be verified.
        </p>
      );

    // 1. the spread, "All occupations" lit
    out.push({
      id: 'pay',
      tag: sectionTag('pay'),
      rows: 'field',
      lit: { rows: ['all'] },
      lead: formatNZDk1(pay.median),
      body: (
        <>
          <p className="story__text">
            a year for the middle career, of the {pay.n} with Tahatū pay.{' '}
            {inTen(pay.in_p05_p95, pay.n).replace(/^./, (c) => c.toUpperCase())} are between {formatNZDk1(pay.p05)} and{' '}
            {formatNZDk1(pay.p95)}.
          </p>
          <p className="story__limits">
            A career's pay here is the midpoint of Tahatū's middle pay band, worked out by us.
          </p>
          {unverified(check.pay)}
          {/* Tahatū's pay note, once on the home page, verbatim, next to its first pay figures */}
          <PayDisclaimer d={meta.pay_disclaimer} compact />
        </>
      ),
      link: { id: 'pay', text: 'Pay by field, in full' },
    });

    // 2. the tail past the cut, the ▸ marks lit
    const all = fields[0];
    const allFive = all ? fiveNumbers(all.occs.map(payValue)) : null;
    const over = (all?.occs ?? []).filter((o) => payValue(o) > AXIS_MAX).sort((a, b) => payValue(b) - payValue(a));
    if (allFive && allFive[4] > AXIS_MAX && over.length > 0) {
      const top = allFive[4];
      const topNames = over.filter((o) => payValue(o) === top).map((o) => o.title_en);
      const rest = over.filter((o) => payValue(o) !== top);
      out.push({
        id: 'tail',
        tag: sectionTag('pay'),
        rows: 'field',
        lit: { pins: true },
        lead: formatNZDk1(top),
        body: (
          <>
            <p className="story__text">
              for {joinAnd(topNames)}, the highest. So the axis stops at {formatNZDCompact(AXIS_MAX)}, and a row whose
              highest is past it ends in ▸ at the cut.
            </p>
            {rest.length > 0 && (
              <p className="story__limits">
                Also past {formatNZDCompact(AXIS_MAX)}:{' '}
                {joinAnd(rest.map((o) => `${o.title_en} ${formatNZDk1(payValue(o))}`))}.
              </p>
            )}
          </>
        ),
        link: { id: 'pay', text: 'Pay by field, in full' },
      });
    }

    // 3. the same axis, training rows; how loosely the two go together
    out.push({
      id: 'training',
      tag: sectionTag('training-pay'),
      rows: 'training',
      lead: <>ρ = {rho.rho.toFixed(2)}</>,
      body: (
        <>
          <p className="story__text">
            Training time and pay are {looseness(rho.rho)}, across the {rho.n} careers with both.
          </p>
          <p className="story__limits">
            Rank correlation (Spearman): 0 is no link; 1 would mean every step up in training time came with a step up
            in pay. Rows are the upper end of Tahatū's training time. {training.noYears} careers with "No specific
            training" have no years and are not drawn. Same {formatNZDCompact(0)}–{formatNZDCompact(AXIS_MAX)} axis
            as above.
          </p>
          {unverified(check.training)}
        </>
      ),
      link: { id: 'training-pay', text: 'Pay against training time, in full' },
    });

    // 4. a step up in training where the median goes down (the largest, if more than one)
    const dip = [...training.dips].sort((a, b) => b.from.five[2] - b.to.five[2] - (a.from.five[2] - a.to.five[2]))[0];
    if (dip) {
      out.push({
        id: 'dip',
        tag: sectionTag('training-pay'),
        rows: 'training',
        lit: { rows: [dip.from.key, dip.to.key] },
        ruler: { at: dip.from.five[2], rows: [dip.from.key, dip.to.key] },
        lead: (
          <>
            {formatNZDk1(dip.from.five[2])}
            <span className="story__sep"> above </span>
            {formatNZDk1(dip.to.five[2])}
          </>
        ),
        body: (
          <p className="story__text">
            The median for careers with {lower(dip.from.name)} of training is {formatNZDk1(dip.from.five[2])}, higher
            than the {formatNZDk1(dip.to.five[2])} for {lower(dip.to.name)}.{' '}
            {training.dips.length === 1
              ? 'It is the only step in which the median goes down.'
              : `It is one of ${training.dips.length} steps in which the median goes down.`}
          </p>
        ),
        link: { id: 'training-pay', text: 'Pay against training time, in full' },
      });
    }
    return out;
  }, [meta, pay, rho, fields, training, check]);

  const groupsFor = (r: Rows) => (r === 'field' ? fields : training.bands);

  // ---- layout: stacked until the script has run and motion is allowed ----
  const [mode, setMode] = useState<'stacked' | 'scroll'>('stacked');
  useLayoutEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const pick = () => setMode(mq?.matches ? 'stacked' : 'scroll');
    pick();
    mq?.addEventListener?.('change', pick);
    return () => mq?.removeEventListener?.('change', pick);
  }, []);

  const [active, setActive] = useState(0);
  const figRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  useLayoutEffect(() => {
    if (mode !== 'scroll') return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const fig = figRef.current;
      if (!fig) return;
      const vh = window.innerHeight;
      // above 960px the line is a little below mid-screen; at 960px and below, the chart is
      // pinned at the top, so the line is half-way down the space left under it
      const narrow = window.matchMedia('(max-width: 960px)').matches;
      const figBottom = fig.getBoundingClientRect().bottom;
      const line = narrow ? figBottom + Math.max(0, vh - figBottom) * 0.5 : vh * 0.55;
      let a = 0;
      cardRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < line) a = i;
      });
      setActive(a);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [mode, steps.length]);

  // The pinned panel keeps the height of its tallest set of rows, so swapping 13 field rows for
  // 6 training rows does not pull the text up under the reader (at 960px and below the panel
  // sits above the text). Reset when the width changes, since rows reflow.
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartMin, setChartMin] = useState(0);
  useLayoutEffect(() => {
    const el = chartRef.current;
    if (mode !== 'scroll' || !el) return;
    let w = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth !== w) {
        w = el.clientWidth;
        setChartMin(0);
        return;
      }
      setChartMin((m) => Math.max(m, el.scrollHeight));
    });
    ro.observe(el);
    const inner = el.firstElementChild;
    if (inner) ro.observe(inner);
    return () => ro.disconnect();
  }, [mode]);

  const card = (s: Step, i: number) => (
    <div
      key={s.id}
      ref={(el) => {
        cardRefs.current[i] = el;
      }}
      className={`story__card${mode === 'scroll' && i === active ? ' is-active' : ''}`}
    >
      <div className="story__tag mono">
        <span>{s.tag}</span>
        <span>
          {i + 1} / {steps.length}
        </span>
      </div>
      <div className="story__lead num">{s.lead}</div>
      {s.body}
      <a
        href={`#/analysis/${s.link.id}`}
        className="lnk story__go"
        onClick={spaLinkClick(onNavigate, `#/analysis/${s.link.id}`)}
      >
        {s.link.text} →
      </a>
    </div>
  );

  const panel = (s: Step, withKey: boolean, ref?: Ref<HTMLDivElement>, minH?: number) => (
    <figure className="story__panel">
      <figcaption className="story__ptitle mono">{ROW_TITLE[s.rows]}</figcaption>
      {withKey && (
        <div className="pf-key story__key">
          <PayKey values={false} />
        </div>
      )}
      <div ref={ref} style={minH ? { minHeight: minH } : undefined}>
        <PayRangeRows
          groups={groupsFor(s.rows)}
          firstIsAll={s.rows === 'field'}
          dense
          pinGutter
          lit={s.lit}
          ruler={s.ruler}
        />
      </div>
    </figure>
  );

  if (mode === 'stacked') {
    return (
      <div className="story story--stacked">
        <div className="pf-key story__key">
          <PayKey values={false} />
        </div>
        {steps.map((s, i) => (
          <div key={s.id} className="story__pair">
            {card(s, i)}
            {panel(s, false)}
          </div>
        ))}
      </div>
    );
  }

  const cur = steps[Math.min(active, steps.length - 1)];
  return (
    <div className="story story--scroll">
      {/* at 960px and below the pinned panel leaves the key out, to keep room for the text */}
      <div className="pf-key story__key">
        <PayKey values={false} />
      </div>
      <div className="story__fig" ref={figRef}>
        {panel(cur, true, chartRef, chartMin)}
      </div>
      <div className="story__steps">{steps.map((s, i) => <div key={s.id} className="story__step">{card(s, i)}</div>)}</div>
    </div>
  );
}
