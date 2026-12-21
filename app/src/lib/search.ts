import type { Recipe } from './types';

export const DIETS = ['vegan', 'vegetarisch', 'Fleisch', 'Fisch'] as const;
export type SortKey = 'new' | 'old' | 'az' | 'za' | 'fast' | 'slow';
export const SORTS: { key: SortKey; label: string }[] = [
  { key: 'new', label: 'Neueste zuerst' },
  { key: 'old', label: 'Älteste zuerst' },
  { key: 'az', label: 'A → Z' },
  { key: 'za', label: 'Z → A' },
  { key: 'fast', label: 'Schnellste zuerst' },
  { key: 'slow', label: 'Langsamste zuerst' },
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
