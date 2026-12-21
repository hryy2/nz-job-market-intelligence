import { Fragment, type ReactNode } from 'react';
import { quarterLabel, type Meta } from '../data/api';

// URLs in the attribution text (the CC BY 4.0 licence link) become links. Only the
// markup changes: the text content stays exactly the file's, so data-attr checks hold.
function withLinks(text: string): ReactNode {
  return text.split(/(https:\/\/[^\s]+)/).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer">
        {part}
      </a>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

// Colophon. Attribution is meta.attribution_sections: the same text as
// out/attribution_public.txt, split into sections by write_attribution() in
// etl/ingest_tahatu.py (build_data.py checks the sections rebuild the file exactly).
// Headings become real headings; every body is shown verbatim (data-attr marks each
// verbatim block so the page text can be checked against the file). The TEC paragraph
// is fixed wording (CLAUDE.md hard constraint 3): always visible, never folded. The
// other bodies fold under their source name. To change any wording, change the script.
export function Footer({ meta }: { meta: Meta }) {
  const q = meta.data_as_of.fact_occupation_annual_change?.quarter;
  const secs = meta.attribution_sections.sections;
  const tec = secs[0];
  const others = tec?.fixed ? secs.slice(1) : secs;
  return (
    <footer className="site-footer bleed" id="sources">
      <div className="page">
        <div className="colophon__top">
          <div className="colophon__brand">
            <span className="colophon__name mono">NZ Job Market Intelligence</span>
            <span className="colophon__meta mono">
              MBIE data to {quarterLabel(q)}
              <br />
              {meta.counts.published} of {meta.counts.records} Tahatū records published
            </span>
          </div>
          <div className="colophon__col">
            <h2 className="colophon__h">Demand data</h2>
            <p>
              MBIE Jobs Online, to {quarterLabel(q)}. Our note: every MBIE index series is set to 100 at Dec 2010
              (we check this on each data run). Levels of different series compare only as change since Dec 2010,
              never as size: a series at 150 does not have more ads than one at 120. Detailed occupation groups
              show annual change, the only figure MBIE publishes for them.
            </p>
          </div>
          <div className="colophon__col">
            <h2 className="colophon__h">Occupation and pay data</h2>
            <p>
              From Tahatū (Tertiary Education Commission), with O*NET and Stats NZ content that reaches us through
              Tahatū; the ANZSCO classification (ABS / Stats NZ). Full attribution for every source is below.
            </p>
          </div>
        </div>

        <section className="attribution" aria-labelledby="attribution-heading">
          {/* row 2: summary (left) beside the TEC fixed wording (right), which is never folded */}
          <div className="attribution__lead">
            <div>
              <h2 id="attribution-heading" className="attribution__h mono">
                Sources and attribution
              </h2>
              <p className="attribution__short">
                Occupation and pay data from Tahatū (Tertiary Education Commission), modified by this project,
                including O*NET and Stats NZ content that reaches us through Tahatū; the ANZSCO classification
                (ABS / Stats NZ); job-ad data from MBIE Jobs Online. All are used under the Creative Commons
                Attribution 4.0 International licence (
                <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
                  CC BY 4.0
                </a>
                ); each source's full notice, with its copyright line where the source gives one, is below. Not
                affiliated with any of them.
              </p>
            </div>
            {tec?.fixed && (
              // Schedule 1 fixed wording, including TEC's disclaimer: always visible, never folded.
              <section className="attribution__tec" aria-label={tec.heading}>
                <h3 className="attribution__sh">{tec.heading}</h3>
                <p className="attribution__text attribution__fixed" data-attr="0.fixed">
                  {withLinks(tec.fixed)}
                </p>
                <details className="attribution__fold">
                  <summary>Modifications by this project, and licence</summary>
                  <div className="attribution__text" data-attr="0.rest">
                    {withLinks(tec.rest ?? "")}
                  </div>
                </details>
              </section>
            )}
          </div>

          {/* row 3: the other sources, equal columns, folded under their names */}
          <div className="attribution__others">
            {others.map((sec) => (
              <section key={sec.heading} className="attribution__sec">
                <details className="attribution__fold">
                  <summary>
                    <h3 className="attribution__sh">{sec.heading}</h3>
                  </summary>
                  <div className="attribution__text" data-attr={`${secs.indexOf(sec)}.body`}>
                    {withLinks(sec.body)}
                  </div>
                </details>
              </section>
            ))}
          </div>

          {/* row 4 */}
          <p className="attribution__closing" data-attr="closing">
            {meta.attribution_sections.closing}
          </p>
        </section>
      </div>
    </footer>
  );
}
