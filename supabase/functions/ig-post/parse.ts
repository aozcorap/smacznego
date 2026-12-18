// Reine Hilfsfunktionen für die Edge Function (ohne Deno-Abhängigkeiten, damit sie testbar sind).

export type PostMeta = { caption: string; title: string; image: string };

// Nur öffentliche Instagram-Beiträge: /p/<id>, /reel/<id>, /tv/<id>, auch mit Nutzername davor.
export function parseAllowedUrl(raw: string): URL | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:') return null;
  if (u.hostname !== 'instagram.com' && u.hostname !== 'www.instagram.com') return null;
  if (!/^\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/[\w-]+\/?$/.test(u.pathname)) return null;
  ['igsh', 'igshid', 'utm_source', 'utm_medium', 'utm_campaign'].forEach((k) => u.searchParams.delete(k));
  return u;
}

function metaContent(html: string, prop: string): string {
  const esc = prop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const a = new RegExp(`<meta[^>]+(?:property|name)=["']${esc}["'][^>]*?content=["']([^"']*)["']`, 'i').exec(html);
  if (a) return a[1];
  const b = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*?(?:property|name)=["']${esc}["']`, 'i').exec(html);
  return b ? b[1] : '';
}

export function extractMeta(html: string): PostMeta {
  return {
    caption: metaContent(html, 'og:description'),
    title: metaContent(html, 'og:title'),
    image: metaContent(html, 'og:image').replace(/&amp;/g, '&'),
  };
}
