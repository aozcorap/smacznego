import type { Recipe, RecipeInput } from './types';

export type { Recipe, RecipeInput };

// Speicherung im localStorage des Browsers (ca. 5 MB Platz).
const KEY = 'smacznego.recipes.v1';

type Stored = { nextId: number; items: Recipe[] };

function load(): Stored {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Stored;
      // Ältere Einträge ohne Kategorie ergänzen.
      parsed.items = parsed.items.map((r) => ({ ...r, category: r.category ?? '' }));
      return parsed;
    }
  } catch {
    // kaputte oder nicht lesbare Daten: mit leerem Katalog starten
  }
  return { nextId: 1, items: [] };
}

function save(s: Stored): void {
  localStorage.setItem(KEY, JSON.stringify(s)); // wirft bei vollem Speicher
}

export function listRecipes(search = ''): Recipe[] {
  const all = [...load().items].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
  const q = search.trim().toLocaleLowerCase('de');
  if (!q) return all;
  return all.filter((r) => `${r.title}\n${r.ingredients}\n${r.tags}\n${r.category}`.toLocaleLowerCase('de').includes(q));
}

export function getRecipe(id: number): Recipe | null {
  return load().items.find((r) => r.id === id) ?? null;
}

export function insertRecipe(i: RecipeInput): number {
  const s = load();
  const id = s.nextId;
  s.items.push({ ...i, id, createdAt: new Date().toISOString() });
  s.nextId = id + 1;
  save(s);
  return id;
}

export function updateRecipe(id: number, i: RecipeInput): void {
  const s = load();
  s.items = s.items.map((r) => (r.id === id ? { ...r, ...i, id, createdAt: r.createdAt } : r));
  save(s);
}

export function deleteRecipe(id: number): void {
  const s = load();
  s.items = s.items.filter((r) => r.id !== id);
  save(s);
}
