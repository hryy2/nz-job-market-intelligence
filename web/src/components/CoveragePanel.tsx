import { quarterLabel, type DemandMode, type Meta } from '../data/api';

// How many occupations have which kind of MBIE demand data (meta.demand_modes, counted
// by build_data.py). Observations only: MBIE does not say why a group has no figure.

const ORDER: DemandMode[] = ['unit', 'unit_unpublished', 'unit_sparse', 'major_fallback', 'none'];
const COLOUR: Record<DemandMode, string> = {
  unit: '#0B2545',
  unit_unpublished: '#526071',
  unit_sparse: '#94A3B8',
  major_fallback: '#CBD5E1',
  none: '#F1F5F9',
};
// The home page's small 06 bar draws with these, so it cannot drift from this one.
export { ORDER as COVERAGE_ORDER, COLOUR as COVERAGE_COLOUR };

export function CoveragePanel({ meta }: { meta: Meta }) {
  const q = quarterLabel(meta.data_as_of.fact_occupation_annual_change?.quarter);
  const minQ = meta.demand_rules.min_own_quarters;
  const text: Record<DemandMode, string> = {
    unit: `have their own ANZSCO group's MBIE series, with a figure for ${q}.`,
    unit_unpublished: `have their own group's series, but MBIE published no figure for that group in ${q}. The chart stops at the last quarter MBIE published.`,
    unit_sparse: `have an own group MBIE published in fewer than ${minQ} quarters. The page shows the whole ANZSCO major group instead, labelled as such.`,
    major_fallback: `belong to an ANZSCO group MBIE does not publish. The page shows the whole major group instead, labelled as such.`,
    none: 'could not be matched to any ANZSCO group: no demand chart.',
  };
  // The five counts must cover every published occupation: the page's sentence says
  // 'N published occupations in all' from meta.counts.published.
  const total = ORDER.reduce((n, m) => n + (meta.demand_modes[m] ?? 0), 0);
  if (total !== meta.counts.published) {
    throw new Error(`demand_modes sum to ${total}, not the ${meta.counts.published} published occupations`);
  }

  return (
    <div className="coverage">
      <div className="coverage__bar" role="img" aria-label={ORDER.map((m) => `${meta.demand_modes[m] ?? 0} ${m}`).join(', ')}>
        {ORDER.map((m) =>
          meta.demand_modes[m] ? (
            <span
              key={m}
              style={{ flexGrow: meta.demand_modes[m], background: COLOUR[m], minWidth: '3px' }}
              title={`${meta.demand_modes[m]}: ${text[m]}`}
            />
          ) : null
        )}
      </div>
      <ul className="coverage__list">
        {ORDER.map((m) => (
          <li key={m}>
            <span className="coverage__key" style={{ background: COLOUR[m] }} aria-hidden="true" />
            <span className="coverage__n num">{meta.demand_modes[m] ?? 0}</span>
            <span className="coverage__t">{text[m]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
