import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import type { NavOpts, SiteData } from '../App';
import { ComparePicker } from '../components/ComparePicker';
import { DemandChart, demandRows, recentStart, type CompareOpts, type Row } from '../components/DemandChart';
import { MappingPanel } from '../components/MappingPanel';
import { PayDisclaimer } from '../components/PayDisclaimer';
import { spaLinkClick } from '../spaLink';
import {
  formatNZD,
  formatNZDCompact,
  loadMajorDemand,
  loadOccupation,
  loadUnitDemand,
  NO_FIELD,
  ordinal,
  useAsync,
  type ListingEntry,
  type MajorDemand,
  type OccupationDetail,
  type UnitDemand,
} from '../data/api';

// #/compare/<a>/<b>: two published occupations side by side, in the detail page's four
// sections and order (1 pay, 2 job ads, 3 the work, 4 getting in). The address is the state:
// the head can swap the sides (replaces the address, no history entry) or change one side
// (a new comparison, a history entry); entries in from a profile page and from Browse.
//
// Each section is one grid: column A and column B, row by row, so the two sides of a row start
// level. At <= 960px the grid becomes one column with all of A's cells, then all of B's, per
// section (pay A, pay B, job ads A, job ads B, ...), never A's whole page then B's.
//
// Honesty rules for this page (CLAUDE.md):
//  - a missing figure says whose figure is missing (Tahatū pay, or MBIE for that ANZSCO group),
//    in the site's existing words; never drawn as zero, never explained
//  - two occupations on one job-ad series (same demand_series, asserted in build_data.py) get
//    one chart, said in words, not two identical charts
//  - each side carries its own mapping tier (MappingPanel), not one mark for the page
//  - Tahatū's pay note, verbatim, once on the page, after the first pay figures
//  - the two sides share axes (pay scale; job-ad quarters and y range), so lengths and
//    heights can be compared across the page

type Side = { occ: OccupationDetail; le: ListingEntry; unit: UnitDemand | null };
type Loaded = { a: Side; b: Side; major: MajorDemand };

async function loadSide(le: ListingEntry): Promise<Side> {
  const occ = await loadOccupation(le.code);
  const u = occ.mapping.demand.unit;
  return { occ, le, unit: u ? await loadUnitDemand(u.file) : null };
}

async function loadBoth(a: ListingEntry, b: ListingEntry): Promise<Loaded> {
  const [sa, sb, major] = await Promise.all([loadSide(a), loadSide(b), loadMajorDemand()]);
  return { a: sa, b: sb, major };
}

type Navigate = (hash: string, opts?: NavOpts) => void;
type Props = { site: SiteData; codes: string[]; onNavigate: Navigate };

// The loaded pair in the address's order, or null if it is a different pair. A swap reuses the
// pair already on screen (flipped) while the new address loads, so the page does not blank.
function orient(l: Loaded | null, ca: string | undefined, cb: string | undefined): Loaded | null {
  if (!l) return null;
  if (l.a.occ.code === ca && l.b.occ.code === cb) return l;
  if (l.a.occ.code === cb && l.b.occ.code === ca) return { a: l.b, b: l.a, major: l.major };
  return null;
}

export function ComparePage({ site, codes, onNavigate }: Props) {
  const find = (c: string) => site.listing.find((o) => o.code === c) ?? null;
  const [ca, cb] = codes;
  const la = ca ? find(ca) : null;
  const lb = cb ? find(cb) : null;
  const ok = codes.length === 2 && la && lb && ca !== cb;
  const state = useAsync(() => (ok ? loadBoth(la!, lb!) : Promise.reject(new Error('not loaded'))), [ca, cb, ok]);

  const last = useRef<Loaded | null>(null);
  if (state.status === 'ok') last.current = state.data;
  const shown = orient(state.status === 'ok' ? state.data : null, ca, cb) ?? orient(last.current, ca, cb);

  if (!ok) return <Problem site={site} codes={codes} onNavigate={onNavigate} />;
  if (shown) return <Compare site={site} data={shown} onNavigate={onNavigate} />;
  if (state.status === 'loading' || state.status === 'ok') {
    return (
      <main className="page" style={{ padding: '64px 0' }}>
        <p className="lede">Loading…</p>
      </main>
    );
  }
  if (state.status === 'error') {
    return (
      <main className="page" style={{ padding: '64px 0' }}>
        <div className="callout-terra" role="alert">
          <b>Could not load these occupations.</b> {state.error}
        </div>
      </main>
    );
  }
  return null;
}

// ---------------- the address does not name two published occupations ----------------

function Problem({ site, codes, onNavigate }: Props) {
  const link = (hash: string, text: ReactNode) => (
    <a href={hash} className="lnk" onClick={spaLinkClick(onNavigate, hash)}>
      {text}
    </a>
  );
  const why = (c: string): ReactNode => {
    const ex = site.meta.counts.excluded.find((e) => e.code === c);
    if (ex) {
      return (
        <>
          <span className="mono">{c}</span> (“{ex.title}”) is a Tahatū record this site does not publish: {ex.reason}
        </>
      );
    }
    return (
      <>
        No published occupation has the code <span className="mono">{c}</span>.
      </>
    );
  };
  const one = (c: string) => site.listing.find((o) => o.code === c);
  const lines: ReactNode[] = [];
  if (codes.length === 0) {
    lines.push('A comparison needs two occupation codes in the address: #/compare/<code>/<code>.');
  } else if (codes.length > 2) {
    lines.push(`A comparison takes two occupation codes; the address has ${codes.length}.`);
  } else if (codes.length === 2 && codes[0] === codes[1]) {
    const o = one(codes[0]);
    lines.push(
      <>
        Both codes are <span className="mono">{codes[0]}</span>: a comparison needs two different occupations.
        {o && <> {link(`#/occupation/${o.code}`, `See ${o.title_en} on its own`)}.</>}
      </>
    );
  } else {
    for (const c of codes) if (!one(c)) lines.push(why(c));
    if (codes.length === 1 && one(codes[0])) {
      const o = one(codes[0])!;
      lines.push(
        <>
          A comparison needs two occupation codes; the address has one, {o.title_en}. Add a second after it
          (#/compare/{o.code}/&lt;code&gt;), or {link(`#/occupation/${o.code}`, `see ${o.title_en} on its own`)}.
        </>
      );
    }
  }
  return (
    <main className="page" style={{ padding: '64px 0' }}>
      <div className="eyebrow">Compare</div>
      <h1 className="h1" style={{ marginTop: '12px' }}>
        Nothing to compare yet
      </h1>
      {lines.map((l, i) => (
        <p key={i} className="lede" style={{ marginTop: '14px' }}>
          {l}
        </p>
      ))}
      <p className="lede" style={{ marginTop: '14px' }}>
        Occupation codes are on each occupation's page.{' '}
        {link('#/browse', `Browse all ${site.meta.counts.published}`)}
      </p>
    </main>
  );
}

// ---------------- the page ----------------

// One row of a section: A's cell then B's. Each cell names its side, for one-column screens.
function Pair({ a, b, label, className = '' }: { a: ReactNode; b: ReactNode; label?: string; className?: string }) {
  return (
    <>
      <div className={`cg-cell cg-a ${className}`}>
        {label && <h3 className="h3-sub cg-h">{label}</h3>}
        {a}
      </div>
      <div className={`cg-cell cg-b ${className}`}>
        {label && <h3 className="h3-sub cg-h">{label}</h3>}
        {b}
      </div>
    </>
  );
}

function SideName({ s, tag }: { s: Side; tag: 'A' | 'B' }) {
  return (
    <div className="cg-name">
      <span className="cg-tag" aria-hidden="true">{tag}</span>
      {s.occ.title_en}
    </div>
  );
}

const none = (what: string) => <p className="cg-none">{what}</p>;

function List({ items, empty }: { items: string[]; empty: string }) {
  if (items.length === 0) return none(empty);
  return (
    <ul className="plain-list">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

// Pay on one scale for both sides, $0 to the larger upper point, so bar lengths compare.
function PayCell({ s, max, compared }: { s: Side; max: number; compared: number }) {
  const p = s.occ.pay;
  if (!p) return none('Tahatū publishes no pay figures for this occupation. No figure is shown and no estimate is substituted; it is not zero.');
  const pct = (v: number) => `${(v / max) * 100}%`;
  const le = s.le;
  return (
    <>
      <p className="cg-pay-mid num">
        {formatNZDCompact(p.mid_lower)} – {formatNZDCompact(p.mid_upper)}
        <span> middle band, a year</span>
      </p>
      <div className="cg-paybar" role="img" aria-label={`Tahatū pay points: lower ${formatNZD(p.lower)}, mid-lower ${formatNZD(p.mid_lower)}, mid-upper ${formatNZD(p.mid_upper)}, upper ${formatNZD(p.upper)}, on a scale from $0 to ${formatNZDCompact(max)}`}>
        <div className="cg-paybar__track" />
        <div className="cg-paybar__full" style={{ left: pct(p.lower), width: pct(p.upper - p.lower) }} />
        <div className="cg-paybar__mid" style={{ left: pct(p.mid_lower), width: pct(p.mid_upper - p.mid_lower) }} />
      </div>
      <div className="cg-paybar__axis mono" aria-hidden="true">
        <span>$0</span>
        <span>{formatNZDCompact(max)}</span>
      </div>
      <dl className="cg-dl">
        <dt>Lower</dt>
        <dd className="num">{formatNZD(p.lower)}</dd>
        <dt>Mid-lower to mid-upper</dt>
        <dd className="num">
          {formatNZD(p.mid_lower)} – {formatNZD(p.mid_upper)}
        </dd>
        <dt>Upper</dt>
        <dd className="num">{formatNZD(p.upper)}</dd>
      </dl>
      {le.pay_mid_band_midpoint !== null && le.pay_mid_band_midpoint_percentile !== null && (
        <p className="cg-note">
          Midpoint of the middle band {formatNZDCompact(le.pay_mid_band_midpoint)}: {ordinal(le.pay_mid_band_midpoint_percentile)} percentile
          of {compared} occupations with Tahatū pay.
        </p>
      )}
    </>
  );
}

// The y values a chart shows in the window, for the other chart to fit its axis to.
function visibleValues(rows: Row[], axis: string[], range: 'recent' | 'all', from: string): number[] {
  const start = range === 'all' ? axis[0] : from;
  return rows
    .filter((r) => r.quarter >= start)
    .flatMap((r) => [r.primary, r.national])
    .filter((v): v is number => v !== null);
}

function Compare({ site, data, onNavigate }: { site: SiteData; data: Loaded; onNavigate: Navigate }) {
  const { a, b, major } = data;
  const meta = site.meta;
  const [range, setRange] = useState<'recent' | 'all'>('recent');
  // Which side's picker is open in the head; closed whenever the pair changes.
  const [changing, setChanging] = useState<'a' | 'b' | null>(null);
  useEffect(() => setChanging(null), [a.occ.code, b.occ.code]);
  const refocus = useRef<'a' | 'b' | null>(null); // after Cancel / Escape, back to that side's button
  const swapHash = `#/compare/${b.occ.code}/${a.occ.code}`;

  const shared = a.le.demand_series !== null && a.le.demand_series === b.le.demand_series;
  const groupOf = (s: Side) => s.occ.mapping.anzsco_code ?? s.occ.mapping.absent_code;
  const sameGroup = groupOf(a) !== null && groupOf(a) === groupOf(b);

  // One quarter axis and one Recent window for both charts.
  const rowsA = useMemo(() => demandRows(a.occ, a.unit, major), [a, major]);
  const rowsB = useMemo(() => demandRows(b.occ, b.unit, major), [b, major]);
  const axis = useMemo(
    () => [...new Set([...rowsA, ...rowsB].map((r) => r.quarter))].sort(),
    [rowsA, rowsB]
  );
  const from = [rowsA, rowsB]
    .filter((r) => r.length > 0)
    .map((r) => r[recentStart(r)].quarter)
    .sort()[0] ?? axis[0];
  const opts = (other: Row[]): CompareOpts => ({
    range,
    onRange: setRange,
    axis,
    from,
    extraY: visibleValues(other, axis, range, from),
  });

  const payMax = Math.max(...[a, b].map((s) => s.occ.pay?.upper ?? 0));
  const payScale = Math.ceil(payMax / 50000) * 50000 || 50000;
  const anyPay = !!(a.occ.pay || b.occ.pay);
  const compared = meta.comparisons.pay_mid_band_midpoint.compared;

  const field = (s: Side) => s.le.field?.name ?? NO_FIELD;
  const profile = (s: Side) => `#/occupation/${s.occ.code}`;
  const names = <Pair a={<SideName s={a} tag="A" />} b={<SideName s={b} tag="B" />} className="cg-names" />;

  const tasks = (s: Side) => s.occ.what.tasks.filter((t) => t.tasks.length > 0);
  const reg = (s: Side) =>
    s.occ.entry.registration ? (
      <p className="cg-p">
        {s.occ.entry.registration.authority}{' '}
        {s.occ.entry.registration.url && (
          <a href={s.occ.entry.registration.url} target="_blank" rel="noopener noreferrer" className="lnk">
            Official site <ExternalLink size={12} style={{ display: 'inline' }} />
          </a>
        )}
      </p>
    ) : (
      none('Tahatū lists no registration body.')
    );
  const prose = (t: string | null, empty: string) => (t ? <p className="cg-p">{t}</p> : none(empty));

  const sharedName = a.unit ? `ANZSCO ${a.unit.anzsco_code} ${a.unit.anzsco_title}` : a.occ.mapping.demand.major?.name ?? '';

  return (
    <main className="cmp-page" style={{ paddingBottom: '72px' }}>
      <section className="b-header bleed">
        <div className="page">
          <div className="eyebrow" style={{ color: 'var(--ink-4)' }}>
            Compare
          </div>
          <div className="cg-swap">
            <a
              href={swapHash}
              className="btn btn--secondary btn--mono"
              onClick={(e) => {
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                onNavigate(swapHash, { replace: true });
              }}
            >
              ⇄ Swap A and B
            </a>
          </div>
          <div className="cg cg--head">
            {[a, b].map((s, i) => {
              const side = i === 0 ? 'a' : 'b';
              const other = i === 0 ? b : a;
              const tag = i === 0 ? 'A' : 'B';
              const otherTag = i === 0 ? 'B' : 'A';
              return (
              <div key={side} className={`cg-cell ${i === 0 ? 'cg-a' : 'cg-b'}`}>
                <div className="cg-headmeta mono">
                  <span className="cg-tag" aria-hidden="true">{i === 0 ? 'A' : 'B'}</span>
                  {field(s)} · {s.occ.code}
                </div>
                <h1 className="h1 cg-title">
                  <a href={profile(s)} className="cg-titlelink" onClick={spaLinkClick(onNavigate, profile(s))}>
                    {s.occ.title_en}
                  </a>
                </h1>
                {s.occ.title_mi && <p className="cg-mi">{s.occ.title_mi}</p>}
                {changing === side ? (
                  <ComparePicker
                    id={`cmp-change-${side}`}
                    listing={site.listing}
                    keep={other.le}
                    side={side}
                    blocked={{
                      [s.occ.code]: `${tag} now`,
                      [other.occ.code]: `Already ${otherTag}: pick a different one`,
                    }}
                    title={`Replace ${tag}, ${s.occ.title_en}, keeping ${otherTag}, ${other.occ.title_en}`}
                    onNavigate={onNavigate}
                    onClose={() => {
                      refocus.current = side;
                      setChanging(null);
                    }}
                  />
                ) : (
                  <div className="cg-actions">
                    <button
                      ref={(el) => {
                        if (el && refocus.current === side) {
                          refocus.current = null;
                          el.focus();
                        }
                      }}
                      type="button"
                      className="btn btn--secondary btn--mono"
                      aria-label={`Change ${tag}, ${s.occ.title_en}`}
                      onClick={() => setChanging(side)}
                    >
                      Change {tag}
                    </button>
                  </div>
                )}
              </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="page">
        <section className="b-sec cmp-sec" aria-labelledby="cmp-1">
          <h2 className="h2" id="cmp-1">
            <span className="b-step">1</span>What you would earn
          </h2>
          <div className="cg">
            {names}
            <Pair a={<PayCell s={a} max={payScale} compared={compared} />} b={<PayCell s={b} max={payScale} compared={compared} />} />
          </div>
          {anyPay && (
            <p className="caption" style={{ marginTop: '14px' }}>
              Four points published by Tahatū, NZD a year. Both bars are drawn on one scale, $0 to {formatNZDCompact(payScale)}, so
              their lengths can be compared.
            </p>
          )}
          <PayDisclaimer d={meta.pay_disclaimer} />
        </section>

        <section className="b-sec cmp-sec" aria-labelledby="cmp-2">
          <h2 className="h2" id="cmp-2">
            <span className="b-step">2</span>Whether job advertising is rising or falling
          </h2>
          {shared ? (
            <>
              <div className="cg">
                {names}
                <Pair
                  a={
                    <>
                      {a.occ.mapping.demand.banner && <p className="demand-banner" role="note">{a.occ.mapping.demand.banner}</p>}
                      <MappingPanel occupation={a.occ} />
                    </>
                  }
                  b={
                    <>
                      {b.occ.mapping.demand.banner && <p className="demand-banner" role="note">{b.occ.mapping.demand.banner}</p>}
                      <MappingPanel occupation={b.occ} />
                    </>
                  }
                />
              </div>
              <p className="cmp-shared" role="note">
                {sameGroup ? (
                  <>
                    These two occupations are matched to the same ANZSCO group, {groupOf(a)}
                    {a.occ.mapping.anzsco_title ? ` ${a.occ.mapping.anzsco_title}` : ''}, so there is one set of job-ad
                    figures, not two. It is drawn once, below.
                  </>
                ) : (
                  <>
                    These two occupations are matched to different ANZSCO groups ({groupOf(a)} and {groupOf(b)}), but for neither
                    is its own group charted here: both show the whole '{a.occ.mapping.demand.major?.name}' major group. So
                    there is one set of job-ad figures, not two. It is drawn once, below.
                  </>
                )}
              </p>
              <div className="cmp-one" aria-label={`Job ads: ${sharedName}, for both occupations`}>
                <DemandChart occupation={a.occ} unit={a.unit} major={major} meta={meta} compare={{ ...opts([]), shared: true }} />
              </div>
            </>
          ) : (
            <div className="cg">
              {names}
              {/* cg-demand: each cell spans two rows of a subgrid (head, chart), so the two charts,
                  which share one vertical scale, start at the same height (index.css) */}
              <Pair
                className="cg-demand"
                a={<DemandChart occupation={a.occ} unit={a.unit} major={major} meta={meta} compare={opts(rowsB)} />}
                b={<DemandChart occupation={b.occ} unit={b.unit} major={major} meta={meta} compare={opts(rowsA)} />}
              />
            </div>
          )}
          <p className="caption" style={{ marginTop: '14px' }}>
            Annual % change on a year earlier, not a count of ads. A gap is a quarter with no MBIE figure: not zero.
            {!shared && ' Both charts use the same quarters and the same vertical scale; the time-range buttons switch both.'}
          </p>
        </section>

        <section className="b-sec cmp-sec" aria-labelledby="cmp-3">
          <h2 className="h2" id="cmp-3">
            <span className="b-step">3</span>What the work is
          </h2>
          <div className="cg">
            {names}
            <Pair
              label="Description"
              a={prose(a.occ.what.description, 'Tahatū has no description for this occupation.')}
              b={prose(b.occ.what.description, 'Tahatū has no description for this occupation.')}
            />
            <Pair
              label="Life on the job"
              a={<List items={a.occ.what.life_on_the_job} empty="Tahatū gives none for this occupation." />}
              b={<List items={b.occ.what.life_on_the_job} empty="Tahatū gives none for this occupation." />}
            />
            <Pair
              label="Work activities"
              a={<List items={a.occ.what.activities} empty="Tahatū lists none for this occupation." />}
              b={<List items={b.occ.what.activities} empty="Tahatū lists none for this occupation." />}
            />
            <Pair
              label="Tasks in its Tahatū group"
              a={<Tasks items={tasks(a)} />}
              b={<Tasks items={tasks(b)} />}
            />
          </div>
          <p className="caption" style={{ marginTop: '14px' }}>
            Tahatū's own wording, side by side. Group tasks describe the whole Tahatū group named above them, not only this job.
          </p>
        </section>

        <section className="b-sec cmp-sec" aria-labelledby="cmp-4" style={{ borderBottom: 0 }}>
          <h2 className="h2" id="cmp-4">
            <span className="b-step">4</span>How to get in
          </h2>
          <div className="cg">
            {names}
            <Pair
              label="Training"
              a={prose(a.occ.entry.training_duration, 'Tahatū gives no training duration.')}
              b={prose(b.occ.entry.training_duration, 'Tahatū gives no training duration.')}
            />
            <Pair label="In short" a={prose(a.occ.entry.summary, 'Tahatū gives no summary.')} b={prose(b.occ.entry.summary, 'Tahatū gives no summary.')} />
            <Pair
              label="At school"
              a={prose(a.occ.entry.in_school, 'Tahatū gives nothing for school.')}
              b={prose(b.occ.entry.in_school, 'Tahatū gives nothing for school.')}
            />
            <Pair
              label="You need"
              a={<List items={a.occ.entry.you_need} empty="Tahatū lists nothing here." />}
              b={<List items={b.occ.entry.you_need} empty="Tahatū lists nothing here." />}
            />
            <Pair
              label="You may need"
              a={<List items={a.occ.entry.you_may_need} empty="Tahatū lists nothing here." />}
              b={<List items={b.occ.entry.you_may_need} empty="Tahatū lists nothing here." />}
            />
            <Pair label="Registration" a={reg(a)} b={reg(b)} />
            <Pair
              className="cg-updated"
              a={<p className="caption">Tahatū record last updated {a.occ.last_updated.slice(0, 10)}.</p>}
              b={<p className="caption">Tahatū record last updated {b.occ.last_updated.slice(0, 10)}.</p>}
            />
          </div>
          <p className="caption" style={{ marginTop: '14px' }}>
            Training is the duration Tahatū gives, in its own words.
            {(a.le.training.no_specific_training || b.le.training.no_specific_training) &&
              ' “No specific training” is not a number of years; it is not zero.'}
          </p>
        </section>
      </div>
    </main>
  );
}

function Tasks({ items }: { items: OccupationDetail['what']['tasks'] }) {
  if (items.length === 0) return none('Tahatū lists no group tasks for this occupation.');
  return (
    <>
      {items.map((t) => (
        <div key={t.minor_code} className="cg-tasks">
          <p className="cg-sub">
            “{t.minor_name}”{t.relation !== 'Primary' ? ` (${t.relation.toLowerCase()})` : ''}
          </p>
          <List items={t.tasks} empty="" />
        </div>
      ))}
    </>
  );
}
