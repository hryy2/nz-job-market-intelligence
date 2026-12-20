// A thin histogram of one comparison across all published occupations, with this
// occupation's bin highlighted. Shows where it sits in the spread, not a rank.
// Values outside the comparison (null) never reach here: the caller shows why instead.

type Props = {
  values: number[];
  value: number;
  binWidth: number;
  /** Bin edges start here (aligns bins, e.g. on whole years or round dollars). */
  origin?: number;
  colour: string;
  /** Shaded value range, e.g. the flat band of demand direction. */
  zone?: [number, number];
  label: string;
};

export function DistBand({ values, value, binWidth, origin = 0, colour, zone, label }: Props) {
  const binOf = (v: number) => Math.floor((v - origin) / binWidth);
  const lo = Math.min(...values, value);
  const hi = Math.max(...values, value);
  const first = binOf(lo);
  const last = binOf(hi);
  const n = last - first + 1;
  const counts = new Array<number>(n).fill(0);
  for (const v of values) counts[binOf(v) - first]++;
  const peak = Math.max(...counts);
  const mine = binOf(value) - first;

  const W = 300;
  const H = 26;
  const bw = W / n;
  const xOf = (v: number) => ((v - (origin + first * binWidth)) / (n * binWidth)) * W;

  return (
    <svg
      className="dist-band"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={label}
    >
      {zone && (
        <rect
          x={Math.max(0, xOf(zone[0]))}
          y={0}
          width={Math.max(0, Math.min(W, xOf(zone[1])) - Math.max(0, xOf(zone[0])))}
          height={H}
          fill="#E2E8F0"
          opacity={0.6}
        />
      )}
      {counts.map((c, i) =>
        c === 0 ? null : (
          <rect
            key={i}
            x={i * bw + (bw > 3 ? 0.5 : 0)}
            y={H - 2 - Math.max(1.5, (c / peak) * (H - 4))}
            width={Math.max(0.8, bw - (bw > 3 ? 1 : 0))}
            height={Math.max(1.5, (c / peak) * (H - 4))}
            fill={i === mine ? colour : '#CBD5E1'}
          />
        )
      )}
      <line x1={0} y1={H - 1} x2={W} y2={H - 1} stroke="#94A3B8" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <line
        x1={xOf(value)}
        y1={0}
        x2={xOf(value)}
        y2={H}
        stroke={colour}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
