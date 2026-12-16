import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import {
  DATASET_META,
  OCCUPATIONS,
  OCCUPATION_FIELD_MAP,
  isSampleOccupation,
} from '../data/mockData';
import {
  formatNZDCompact,
  formatSignedPct,
  getFieldMapping,
  resolveOccupationDemand,
} from '../utils/demand';

type BrowsePageProps = {
  initialFieldFilter?: string;
  onNavigate: (hash: string) => void;
};

type SortKey = 'title' | 'pay' | 'demand';
type SortDir = 'asc' | 'desc';

export function BrowsePage({ initialFieldFilter = 'All fields', onNavigate }: BrowsePageProps) {
  const [search, setSearch] = useState('');
  const [fieldFilter, setFieldFilter] = useState(
    initialFieldFilter === 'all' ? 'All fields' : initialFieldFilter
  );
  const [sortKey, setSortKey] = useState<SortKey>('title');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const fieldChips = useMemo(() => {
    const unique = Array.from(new Set(OCCUPATION_FIELD_MAP.map((m) => m.field_label)));
    return ['All fields', ...unique];
  }, []);

  const enrichedRows = useMemo(() => {
    return OCCUPATIONS.map((occ) => {
      const field = getFieldMapping(occ.occupation_code);
      const demand = resolveOccupationDemand(occ.occupation_code);
      const sample = isSampleOccupation(occ.occupation_code);
      let demandNum: number | null = null;
      if (demand.state === 'own') demandNum = demand.latest.annual_pct_change;
      else if (demand.state === 'industry_fallback' || demand.state === 'major_group') {
        demandNum = demand.latest.yoy_pct;
      }
      return {
        occ,
        sample,
        fieldLabel: field?.field_label ?? 'Other',
        demand,
        demandNum,
      };
    });
  }, []);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = enrichedRows.filter((r) => {
      if (fieldFilter !== 'All fields' && r.fieldLabel !== fieldFilter) return false;
      if (q) {
        const hay = `${r.occ.title_en} ${r.occ.title_mi} ${r.occ.alt_titles_en} ${r.occ.occupation_code}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'title') {
        cmp = a.occ.title_en.localeCompare(b.occ.title_en);
      } else if (sortKey === 'pay') {
        const pa =
          a.occ.has_pay === 1 && typeof a.occ.pay_mid_upper === 'number'
            ? a.occ.pay_mid_upper
            : -1;
        const pb =
          b.occ.has_pay === 1 && typeof b.occ.pay_mid_upper === 'number'
            ? b.occ.pay_mid_upper
            : -1;
        cmp = pa - pb;
      } else if (sortKey === 'demand') {
        const da = a.demandNum ?? -999;
        const db = b.demandNum ?? -999;
        cmp = da - db;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [enrichedRows, fieldFilter, search, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'title' ? 'asc' : 'desc');
    }
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return <ArrowUpDown size={13} aria-hidden="true" />;
    return sortDir === 'asc' ? (
      <ArrowUp size={13} aria-hidden="true" />
    ) : (
      <ArrowDown size={13} aria-hidden="true" />
    );
  };

  return (
    <main style={{ paddingBottom: '84px' }}>
      <section className="b-header bleed">
        <div className="page">
          <div className="eyebrow">
            Directory · {DATASET_META.total_occupations_nz} Occupations ·{' '}
            {DATASET_META.data_to_label}
          </div>
          <h1 className="h1" style={{ marginTop: '10px', fontSize: 'clamp(34px, 4.5vw, 44px)' }}>
            Every career, side by side
          </h1>
          <p className="lede" style={{ marginTop: '10px' }}>
            Published Tahatū occupations with four-point pay ranges and whether their occupation or
            industry series is advertising more or less than a year ago.
          </p>

          <div style={{ marginTop: '22px' }}>
            <label htmlFor="browse-q" className="sr-only">
              Filter by title or alternative name
            </label>
            <input
              id="browse-q"
              type="search"
              placeholder="Filter by title, te reo Māori, or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                maxWidth: '420px',
                height: '44px',
                padding: '0 14px',
                border: '1.5px solid var(--navy)',
                borderRadius: '4px',
                background: '#fff',
              }}
            />
          </div>

          <div style={{ marginTop: '16px' }} role="group" aria-label="Filter by field">
            {fieldChips.map((chip) => (
              <button
                key={chip}
                type="button"
                className={`chip ${fieldFilter === chip ? 'on' : ''}`}
                onClick={() => setFieldFilter(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="bleed" style={{ paddingTop: '28px' }}>
        <div className="page">
          <div className="browse-table-wrap">
            <table className="browse-table">
              <thead>
                <tr>
                  <th scope="col">
                    <button
                      type="button"
                      className="lnk"
                      style={{
                        borderBottom: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                      onClick={() => toggleSort('title')}
                    >
                      Career {renderSortIcon('title')}
                    </button>
                  </th>
                  <th scope="col" style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className="lnk"
                      style={{
                        borderBottom: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                      onClick={() => toggleSort('pay')}
                    >
                      Four-point pay {renderSortIcon('pay')}
                    </button>
                  </th>
                  <th scope="col" style={{ textAlign: 'right' }}>
                    Training
                  </th>
                  <th scope="col" style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className="lnk"
                      style={{
                        borderBottom: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                      onClick={() => toggleSort('demand')}
                    >
                      Hiring demand ({DATASET_META.latest_quarter}) {renderSortIcon('demand')}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ padding: '24px 14px', color: 'var(--ink-4)' }}>
                      No occupations match this filter.
                    </td>
                  </tr>
                ) : (
                  rows.map(({ occ, sample, fieldLabel, demand }) => (
                    <tr key={occ.occupation_code}>
                      <td>
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: '8px',
                          }}
                        >
                          <a
                            href={`#/occupation/${occ.occupation_code}`}
                            className="tt lnk"
                            style={{ borderBottom: 0 }}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(`#/occupation/${occ.occupation_code}`);
                            }}
                          >
                            {occ.title_en}
                          </a>
                          {sample ? (
                            <span className="sample-tag">Sample</span>
                          ) : (
                            <span className="real-tag">Real seed</span>
                          )}
                        </div>
                        <span className="ts">
                          {occ.title_mi} · {occ.occupation_code} · {fieldLabel}
                        </span>
                      </td>

                      <td className="num" style={{ textAlign: 'right' }}>
                        {occ.has_pay === 1 ? (
                          <span
                            className="mono"
                            style={{ fontSize: '14px', color: 'var(--navy)' }}
                          >
                            {formatNZDCompact(occ.pay_lower)} /{' '}
                            <b>
                              {formatNZDCompact(occ.pay_mid_lower)}–
                              {formatNZDCompact(occ.pay_mid_upper)}
                            </b>{' '}
                            / {formatNZDCompact(occ.pay_upper)}
                          </span>
                        ) : (
                          <span className="na">to load</span>
                        )}
                      </td>

                      <td className="num" style={{ textAlign: 'right' }}>
                        {occ.training_duration !== 'to load' ? (
                          <span style={{ fontSize: '14px', color: 'var(--ink-2)' }}>
                            {occ.training_duration}
                          </span>
                        ) : (
                          <span className="na">to load</span>
                        )}
                      </td>

                      <td className="num mono" style={{ textAlign: 'right', fontSize: '14px' }}>
                        {demand.state === 'own' && (
                          <span className={demand.latest.annual_pct_change >= 0 ? 'up' : 'dn'}>
                            {demand.latest.annual_pct_change >= 0 ? '↗' : '↘'}{' '}
                            {formatSignedPct(demand.latest.annual_pct_change)}
                            {sample ? ' (sample)' : ''}
                          </span>
                        )}
                        {demand.state === 'industry_fallback' && (
                          <span>
                            <span className={(demand.latest.yoy_pct ?? 0) >= 0 ? 'up' : 'dn'}>
                              {(demand.latest.yoy_pct ?? 0) >= 0 ? '↗' : '↘'}{' '}
                              {formatSignedPct(demand.latest.yoy_pct)}
                            </span>
                            <span className="ts" style={{ textAlign: 'right' }}>
                              {demand.industry} fallback
                            </span>
                          </span>
                        )}
                        {demand.state === 'major_group' && (
                          <span>
                            <span className={(demand.latest.yoy_pct ?? 0) >= 0 ? 'up' : 'dn'}>
                              {(demand.latest.yoy_pct ?? 0) >= 0 ? '↗' : '↘'}{' '}
                              {formatSignedPct(demand.latest.yoy_pct)}
                            </span>
                            <span className="ts" style={{ textAlign: 'right' }}>
                              Major group {demand.major_group}
                            </span>
                          </span>
                        )}
                        {demand.state === 'no_data' && <span className="na">not covered</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '24px' }}>
            <p className="prose-limit" style={{ fontSize: '14px', lineHeight: 1.65, color: 'var(--ink-3)', margin: 0 }}>
              Showing {rows.length} of {DATASET_META.total_occupations_nz} occupations (
              {DATASET_META.total_occupations_nz - OCCUPATIONS.length} to load). Only{' '}
              <b>Accommodation manager</b> carries real Tahatū pay and training figures here; all
              other rows carry <code className="mono">to load</code> rather than invented figures.
            </p>
            <p className="caption" style={{ marginTop: '8px' }}>
              Pay figures cannot be used for salary negotiation or visa applications.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
