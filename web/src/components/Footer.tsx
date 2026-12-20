import { quarterLabel, type Meta } from '../data/api';

// Attribution is meta.attribution_sections: the same text as
// out/attribution_public.txt, split into sections by write_attribution() in
// etl/ingest_tahatu.py (build_data.py checks the sections rebuild the file exactly).
// Headings become real headings; every body is shown verbatim. The TEC paragraph is
// fixed wording (CLAUDE.md hard constraint 3). To change it, change the script.
export function Footer({ meta }: { meta: Meta }) {
  const q = meta.data_as_of.fact_occupation_annual_change?.quarter;
  return (
    <footer className="site-footer bleed" id="sources">
      <div className="page">
        <div className="footer-grid">
          <p className="footer-col">
            <strong style={{ color: 'var(--ink-2)' }}>Demand data</strong> is MBIE Jobs Online, to{' '}
            {quarterLabel(q)}. Our note: each MBIE series is an index rebased to 100 at Dec 2010 on
            its own, so this site shows only change over time, never levels compared between
            series.
          </p>
          <p className="footer-col">
            <strong style={{ color: 'var(--ink-2)' }}>Occupation and pay data</strong> is from
            Tahatū (Tertiary Education Commission). Full attribution for every source is below.
          </p>
          <p className="footer-col footer-col--meta">
            <span>MBIE data to {quarterLabel(q)}</span>
            <br />
            <span>
              {meta.counts.published} of {meta.counts.records} Tahatū records published
            </span>
          </p>
        </div>

        <section className="attribution" aria-labelledby="attribution-heading">
          <h2 id="attribution-heading" className="attribution__h">
            Sources and attribution
          </h2>
          <p className="attribution__short">
            Occupation and pay data from Tahatū (Tertiary Education Commission, CC BY 4.0), modified by this
            project, including O*NET and Stats NZ content that reaches us through Tahatū; the ANZSCO
            classification (ABS / Stats NZ); job-ad data from MBIE Jobs Online. Not affiliated with any of them.
          </p>
          <details className="attribution__full">
            <summary>Full attribution and modifications</summary>
            {meta.attribution_sections.sections.map((sec) => (
              <section key={sec.heading} className="attribution__sec">
                <h3 className="attribution__sh">{sec.heading}</h3>
                <div className="attribution__text">{sec.body}</div>
              </section>
            ))}
            <p className="attribution__text attribution__closing">{meta.attribution_sections.closing}</p>
          </details>
        </section>
      </div>
    </footer>
  );
}
