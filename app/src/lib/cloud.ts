// Verbindung zu Supabase: Katalog pro Benutzername, ohne Anmeldung (Funktionen `smacznego_*`).
// Der Schlüssel unten ist der öffentliche Web-Schlüssel (dafür gedacht, im Browser zu stehen).
const BASE = 'https://oyvsbuynoyhawtzrutbs.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_blzab8RXEVG_dMbv8KW7mg_D6dCXm-K';
const USER_KEY = 'smacznego.user.v1';

export async function rpc<T = void>(fn: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(BASE + fn, {
    method: 'POST',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${fn}: ${res.status}`);
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const getUser = (): string | null => localStorage.getItem(USER_KEY);

export function clearUser(): void {
  for (const k of [USER_KEY, 'smacznego.recipes.v1', 'smacznego.categories.v1', 'smacznego.pendingDelete.v1']) {
    localStorage.removeItem(k);
  }
}

export type LoginResult = 'ok' | 'taken' | 'unknown' | 'offline' | 'invalid';

// Neuen Namen anlegen. 'taken' = schon vergeben.
export async function createUser(raw: string): Promise<LoginResult> {
  const name = raw.trim().replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 30) return 'invalid';
  try {
    const free = await rpc<boolean>('smacznego_create_user', { n: name });
    if (!free) return 'taken';
    localStorage.setItem(USER_KEY, name);
    return 'ok';
  } catch {
    return 'offline';
  }
}

// Mit einem vorhandenen Namen weitermachen (zweites Gerät).
export async function loginUser(raw: string): Promise<LoginResult> {
  const name = raw.trim().replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 30) return 'invalid';
  try {
    const exists = await rpc<boolean>('smacznego_user_exists', { n: name });
    if (!exists) return 'unknown';
    localStorage.setItem(USER_KEY, name);
    return 'ok';
  } catch {
    return 'offline';
  }
}
