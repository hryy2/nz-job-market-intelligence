// The analysis page's sections, in page order: one entry per <section className="sec"> in
// AnalysisPage.tsx (build_data.py reads both files and stops if the ids differ, in order).
// The sticky section strip, the home page's description of the analysis, every section
// number shown on the site (eyebrows, the strip, the home page's tags, cross-references
// such as "the groups in 03–04") and the home page's short labels are made from this list,
// so adding, removing or moving a section renumbers all of them at once. (The home sentence
// was once written by hand and went stale; hand-written numbers would let two 05s appear.)
// Ids never change with the numbering: the home page links to sections by id.
//
// numbers: how many numbers a section takes. 03–04 was two sections (this quarter's bars,
//   the last four years' small charts) merged into one, and kept both numbers.
// tag: the short label the home page shows beside the number ("01 · Pay"); only sections
//   the home page shows need one, and build_data.py checks that each one it shows has one.
type Section = { id: string; numbers: 1 | 2; strip: string; tag?: string; summary: string };

export const SECTIONS = [
  { id: 'pay', numbers: 1, strip: 'Pay by field', tag: 'Pay', summary: 'pay by field' },
  { id: 'training-pay', numbers: 1, strip: 'Pay × training', tag: 'Pay and training', summary: 'pay against training time' },
  { id: 'change', numbers: 2, strip: 'Annual change', tag: 'Job ads', summary: 'job-ad change by major group' },
  { id: 'industry', numbers: 1, strip: 'By industry', summary: 'job-ad change by industry' },
  { id: 'skill', numbers: 1, strip: 'By skill level', summary: 'job-ad change by skill level' },
  { id: 'coverage', numbers: 1, strip: 'Data coverage', tag: 'Demand data', summary: 'what demand data each career has' },
] as const satisfies readonly Section[];

export type AnalysisSection = (typeof SECTIONS)[number]['id'];
export const ANALYSIS_SECTIONS: readonly AnalysisSection[] = SECTIONS.map((s) => s.id);

// "01", or "03–04" for a section that takes two numbers; counted from the list, so they
// run 01, 02, … in page order with no gap and no repeat.
const pad = (n: number): string => String(n).padStart(2, '0');
const NUMBER = new Map<string, string>();
{
  let next = 1;
  for (const s of SECTIONS as readonly Section[]) {
    NUMBER.set(s.id, s.numbers === 1 ? pad(next) : `${pad(next)}–${pad(next + s.numbers - 1)}`);
    next += s.numbers;
  }
}
export const sectionNo = (id: AnalysisSection): string => NUMBER.get(id) ?? '';

// "01 · Pay": the home page's tag for a section.
export function sectionTag(id: AnalysisSection): string {
  const s = (SECTIONS as readonly Section[]).find((x) => x.id === id);
  return s?.tag ? `${sectionNo(id)} · ${s.tag}` : sectionNo(id);
}

// "01 Pay by field": the sticky strip's label.
export const sectionStrip = (id: AnalysisSection): string =>
  `${sectionNo(id)} ${(SECTIONS as readonly Section[]).find((x) => x.id === id)?.strip ?? ''}`;

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
// "six", or digits past ten
const N: number = SECTIONS.length;
export const sectionCount = (): string => WORDS[N] ?? String(N);

// "Six sections: pay by field, …, and what demand data each career has."
export function sectionsSentence(): string {
  const parts: string[] = SECTIONS.map((s) => s.summary);
  const list = parts.length <= 2 ? parts.join(' and ') : `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`;
  const n = sectionCount();
  return `${n.charAt(0).toUpperCase()}${n.slice(1)} section${N === 1 ? '' : 's'}: ${list}.`;
}
