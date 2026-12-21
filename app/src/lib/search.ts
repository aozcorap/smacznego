import type { Recipe } from './types';

export const DIETS = ['vegan', 'vegetarisch', 'Fleisch', 'Fisch'] as const;
export type SortKey = 'new' | 'old' | 'az' | 'za' | 'fast' | 'slow';
// Drei Sortierarten, jede in zwei Richtungen. Zweiter Tipp auf die aktive Art dreht die Richtung um.
export const SORT_GROUPS: { id: string; main: SortKey; reverse: SortKey; label: string; reverseLabel: string }[] = [
  { id: 'date', main: 'new', reverse: 'old', label: 'Neueste', reverseLabel: 'Älteste' },
  { id: 'time', main: 'fast', reverse: 'slow', label: 'Schnellste', reverseLabel: 'Langsamste' },
  { id: 'name', main: 'az', reverse: 'za', label: 'A–Z', reverseLabel: 'Z–A' },
];

// Kleinschreiben und Akzente entfernen: „apfel“ findet „Äpfel“, „ss“ findet „ß“.
export function normalize(s: string): string {
  return s.toLocaleLowerCase('de').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Alle Suchwörter müssen irgendwo vorkommen (Titel, Zutaten, Schritte, Tags, Kategorie, Notizen).
export function matchesQuery(r: Recipe, query: string): boolean {
  const tokens = normalize(query).split(/\s+/).filter(Boolean).map((t) => t.replace(/^#/, ''));
  if (tokens.length === 0) return true;
  const hay = normalize([r.title, r.ingredients, r.steps, r.tags, r.category, r.notes].join('\n'));
  return tokens.every((t) => hay.includes(t));
}

export function sortRecipes(list: Recipe[], key: SortKey): Recipe[] {
  const copy = [...list];
  const byDate = (a: Recipe, b: Recipe) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id;
  if (key === 'az') copy.sort((a, b) => a.title.localeCompare(b.title, 'de'));
  else if (key === 'za') copy.sort((a, b) => b.title.localeCompare(a.title, 'de'));
  else if (key === 'fast') copy.sort((a, b) => (a.minutes ?? 1e9) - (b.minutes ?? 1e9) || byDate(a, b));
  else if (key === 'slow') copy.sort((a, b) => (b.minutes ?? -1) - (a.minutes ?? -1) || byDate(a, b));
  else if (key === 'old') copy.sort((a, b) => byDate(b, a));
  else copy.sort(byDate);
  return copy;
}

export const tagsOf = (r: Recipe): string[] => r.tags.split(',').map((t) => t.trim()).filter(Boolean);

export const hasTag = (r: Recipe, tag: string): boolean =>
  tagsOf(r).some((t) => t.toLocaleLowerCase('de') === tag.toLocaleLowerCase('de'));

// Häufigste Tags für die Schnellauswahl unter der Suche (ohne Ernährungsformen).
export function topTags(list: Recipe[], n = 6): string[] {
  const diets = new Set(DIETS.map((d) => d.toLocaleLowerCase('de')));
  const counts = new Map<string, { label: string; count: number }>();
  for (const r of list) {
    for (const t of tagsOf(r)) {
      const key = t.toLocaleLowerCase('de');
      if (diets.has(key)) continue;
      const cur = counts.get(key);
      if (cur) cur.count += 1;
      else counts.set(key, { label: t, count: 1 });
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, n).map((x) => x.label);
}
