import { CATEGORIES } from './categorize';
import { getUser, rpc } from './cloud';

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
  const user = getUser();
  if (user) rpc('smacznego_category_add', { n: user, c: n }).catch(() => {});
  return n;
}

// Eigene Kategorien mit Supabase abgleichen (Vereinigung beider Seiten).
export async function syncCategories(): Promise<void> {
  const user = getUser();
  if (!user) return;
  const remote = (await rpc<string[]>('smacznego_categories_list', { n: user })) ?? [];
  const local = customCategories();
  for (const c of local) if (!remote.some((r) => same(r, c))) await rpc('smacznego_category_add', { n: user, c });
  const all = [...remote];
  for (const c of local) if (!all.some((r) => same(r, c))) all.push(c);
  localStorage.setItem(KEY, JSON.stringify(all));
}
