import type { Recipe, RecipeInput } from './types';
import { onlyDiets, stripHashtags } from './hashtags';
import { getUser, rpc } from './cloud';
import { syncCategories } from './categories';

export type { Recipe, RecipeInput };

// Der Browser (localStorage) dient als schneller Zwischenspeicher. Die Wahrheit liegt in Supabase, pro Benutzername.
// Schreiben geht erst lokal, dann ins Netz. Schlägt das fehl, holt `syncAll` es beim nächsten Start nach.
const KEY = 'smacznego.recipes.v1';

type Stored = { nextId: number; items: Recipe[] };

function load(): Stored {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Stored;
      // Ältere Einträge ohne Kategorie ergänzen.
      parsed.items = parsed.items.map((r) => ({
        ...r,
        category: r.category ?? '',
        favorite: r.favorite ?? false,
        // Hashtags aus älteren Einträgen entfernen
        tags: onlyDiets(r.tags ?? ''),
        ingredients: stripHashtags(r.ingredients ?? ''),
        steps: stripHashtags(r.steps ?? ''),
        notes: stripHashtags(r.notes ?? ''),
      }));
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

export function listRecipes(): Recipe[] {
  return [...load().items].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
}

export function getRecipe(id: number): Recipe | null {
  return load().items.find((r) => r.id === id) ?? null;
}

// Eindeutige Nummer auch über mehrere Geräte (Zeitstempel in Mikrosekunden-Nähe plus Zufall).
const newId = (): number => Date.now() * 1000 + Math.floor(Math.random() * 1000);

const push = (r: Recipe): void => {
  const user = getUser();
  if (user) rpc('smacznego_save', { n: user, rid: r.id, d: r }).catch(() => {});
};

export function insertRecipe(i: RecipeInput): number {
  const s = load();
  const r: Recipe = { ...i, id: newId(), createdAt: new Date().toISOString() };
  s.items.push(r);
  save(s);
  push(r);
  return r.id;
}

export function updateRecipe(id: number, i: RecipeInput): void {
  const s = load();
  let updated: Recipe | null = null;
  s.items = s.items.map((r) => (r.id === id ? (updated = { ...r, ...i, id, createdAt: r.createdAt }) : r));
  save(s);
  if (updated) push(updated);
}

const PENDING = 'smacznego.pendingDelete.v1';
const readPending = (): number[] => {
  try { return JSON.parse(localStorage.getItem(PENDING) ?? '[]'); } catch { return []; }
};

export function deleteRecipe(id: number): void {
  const s = load();
  s.items = s.items.filter((r) => r.id !== id);
  save(s);
  const user = getUser();
  if (!user) return;
  localStorage.setItem(PENDING, JSON.stringify([...readPending(), id]));
  rpc('smacznego_delete', { n: user, rid: id })
    .then(() => localStorage.setItem(PENDING, JSON.stringify(readPending().filter((x) => x !== id))))
    .catch(() => {});
}

export function toggleFavorite(id: number): boolean {
  const s = load();
  let now = false;
  let changed: Recipe | null = null;
  s.items = s.items.map((r) => {
    if (r.id !== id) return r;
    now = !r.favorite;
    return (changed = { ...r, favorite: now });
  });
  save(s);
  if (changed) push(changed);
  return now;
}

// Gleicht mit Supabase ab: offene Löschungen senden, Katalog holen, nur lokal vorhandene Rezepte hochladen
// (auch die aus der Zeit vor der Cloud). Gibt false zurück, wenn kein Netz da ist oder niemand angemeldet ist.
let running: Promise<boolean> | null = null;
export function syncAll(): Promise<boolean> {
  if (!running) running = doSync().finally(() => { running = null; });
  return running;
}

async function doSync(): Promise<boolean> {
  const user = getUser();
  if (!user) return false;
  try {
    for (const id of readPending()) await rpc('smacznego_delete', { n: user, rid: id });
    localStorage.setItem(PENDING, '[]');
    const remote = await rpc<{ id: number; data: Recipe }[]>('smacznego_list', { n: user });
    const known = new Set(remote.map((r) => r.id));
    const merged: Recipe[] = remote.map((r) => ({ ...r.data, id: r.id }));
    for (const l of load().items) {
      if (known.has(l.id)) continue;
      const r = l.id < 1e12 ? { ...l, id: newId() } : l; // alte Nummern (1, 2, …) bekommen eine eindeutige
      await rpc('smacznego_save', { n: user, rid: r.id, d: r });
      merged.push(r);
    }
    save({ nextId: 1, items: merged });
    await syncCategories();
    return true;
  } catch {
    return false;
  }
}
