import { CATEGORIES } from './categorize';

// Eigene Kategorien liegen wie die Rezepte im localStorage dieses Geräts.
const KEY = 'smacznego.categories.v1';

export function customCategories(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

const same = (a: string, b: string) => a.toLocaleLowerCase('de') === b.toLocaleLowerCase('de');

// Standard- und eigene Kategorien; `extra` für Kategorien, die nur an Rezepten hängen.
export function allCategories(extra: string[] = []): string[] {
  const out: string[] = [...CATEGORIES];
  for (const c of [...customCategories(), ...extra]) if (c && !out.some((o) => same(o, c))) out.push(c);
  return out;
}

// Legt eine Kategorie an und gibt ihren Namen zurück (bei Dopplung den vorhandenen). Leer = ungültig.
export function addCategory(name: string): string {
  const n = name.trim().replace(/\s+/g, ' ').slice(0, 30);
  if (!n) return '';
  const existing = allCategories().find((c) => same(c, n));
  if (existing) return existing;
  localStorage.setItem(KEY, JSON.stringify([...customCategories(), n]));
  return n;
}
