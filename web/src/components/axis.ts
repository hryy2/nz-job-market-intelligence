// y domain fitted to the data: always contains 0, never cuts a point off.
// Ticks are "nice" steps inside the domain; the domain itself is the data range
// (with 0) plus a small pad, not rounded out to whole steps.
export function fitAxis(values: number[], targetTicks = 5, pad = 0.06) {
  const lo = Math.min(0, ...values);
  const hi = Math.max(0, ...values);
  const span = hi - lo || 1;
  const min = lo - span * pad * (lo < 0 ? 1 : 0);
  const max = hi + span * pad * (hi > 0 ? 1 : 0) || span * pad;
  const step = niceStep(span / targetTicks);
  const ticks: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max + 1e-9; t += step) ticks.push(Math.round(t * 1e6) / 1e6);
  if (!ticks.includes(0)) ticks.push(0);
  ticks.sort((a, b) => a - b);
  return { min, max, ticks };
}

function niceStep(raw: number): number {
  if (raw <= 0) return 10;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= raw) return m * p;
  return 10 * p;
}
