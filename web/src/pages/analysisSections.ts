// The analysis page's sections, in page order: one entry per <section className="sec"> in
// AnalysisPage.tsx (build_data.py reads both files and stops if the ids differ, in order).
// The sticky section strip and the home page's description of the analysis are made from
// this list, so adding or removing a section changes both (the home sentence was once
// written by hand and went stale: it still listed sections that had been merged or removed).
// Ids never change with the numbering: the home page links to sections by id.
export const SECTIONS = [
  { id: 'pay', strip: '01 Pay by field', summary: 'pay by field' },
  { id: 'training-pay', strip: '02 Pay × training', summary: 'pay against training time' },
  { id: 'change', strip: '03–04 Annual change', summary: 'job-ad change by major group' },
  { id: 'industry', strip: '05 By industry', summary: 'job-ad change by industry' },
  { id: 'skill', strip: '06 By skill level', summary: 'job-ad change by skill level' },
  { id: 'coverage', strip: '07 Data coverage', summary: 'what demand data each career has' },
] as const;

export type AnalysisSection = (typeof SECTIONS)[number]['id'];
export const ANALYSIS_SECTIONS: readonly AnalysisSection[] = SECTIONS.map((s) => s.id);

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
