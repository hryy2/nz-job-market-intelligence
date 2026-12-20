// Title search shared by Browse (moved from the removed home hero).
export function searchListing<T extends { title_en: string; title_mi: string | null; alt_titles: string[]; code: string }>(
  listing: T[],
  query: string
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return listing;
  const scored: [number, T][] = [];
  for (const o of listing) {
    const t = o.title_en.toLowerCase();
    let s = -1;
    if (t.startsWith(q)) s = 0;
    else if (t.includes(q)) s = 1;
    else if ((o.title_mi ?? '').toLowerCase().includes(q)) s = 2;
    else if (o.alt_titles.some((a) => a.toLowerCase().includes(q))) s = 3;
    else if (o.code.toLowerCase() === q) s = 4;
    if (s >= 0) scored.push([s, o]);
  }
  return scored.sort((a, b) => a[0] - b[0] || a[1].title_en.localeCompare(b[1].title_en)).map((x) => x[1]);
}
