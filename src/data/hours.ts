// Godziny otwarcia biura. Dane w src/content/godziny.json (edytowane z panelu /admin).
// Funkcje formatujące są wspólne dla strony i podglądu w panelu.

export interface Day {
  closed: boolean;
  opens: string; // "HH:MM"
  closes: string; // "HH:MM"
}

export interface Hours {
  days: Day[]; // 7 dni, od poniedziałku
  note: string;
}

export const DAY_NAMES = ['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela'];
const SHORT = ['Pon.', 'Wt.', 'Śr.', 'Czw.', 'Pt.', 'Sob.', 'Niedz.'];
const SCHEMA_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const time = (t: string) => t.replace(/^0(\d)/, '$1');
const key = (d: Day) => (d.closed ? 'closed' : `${d.opens}-${d.closes}`);

/** Kolejne dni o tych samych godzinach łączy w jedną linię, np. „Wt.–pt. 9:00–20:00”. */
export function hoursLines(days: Day[]): string[] {
  const lines: string[] = [];
  for (let i = 0; i < days.length; ) {
    let j = i;
    while (j + 1 < days.length && key(days[j + 1]) === key(days[i])) j++;
    const label = i === j ? SHORT[i] : `${SHORT[i]}–${SHORT[j].toLowerCase()}`;
    const d = days[i];
    lines.push(`${label} ${d.closed ? 'nieczynne' : `${time(d.opens)}–${time(d.closes)}`}`);
    i = j + 1;
  }
  return lines;
}

/** openingHoursSpecification dla schema.org (dni o tych samych godzinach razem). */
export function hoursJsonLd(days: Day[]) {
  const groups = new Map<string, { opens: string; closes: string; dayOfWeek: string[] }>();
  days.forEach((d, i) => {
    if (d.closed) return;
    const k = key(d);
    if (!groups.has(k)) groups.set(k, { opens: d.opens, closes: d.closes, dayOfWeek: [] });
    groups.get(k)!.dayOfWeek.push(SCHEMA_DAYS[i]);
  });
  return [...groups.values()].map((g) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: g.dayOfWeek.length === 1 ? g.dayOfWeek[0] : g.dayOfWeek,
    opens: g.opens,
    closes: g.closes,
  }));
}
