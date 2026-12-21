// Holt Beschreibung und Bild eines öffentlichen Instagram-Beitrags (og:-Tags der Seite).
// Inoffiziell: Instagram kann Abfragen von Servern jederzeit blockieren.
import { extractMeta, parseAllowedUrl } from './parse.ts';

const ALLOWED_ORIGINS = ['https://aozcorap.github.io', 'capacitor://localhost', 'http://localhost:8081', 'http://localhost:8082'];
const UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const MAX_IMAGE_BYTES = 1_500_000;

function toBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin') ?? '';
  const headers = {
    'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    Vary: 'Origin',
    'Content-Type': 'application/json; charset=utf-8',
  };
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });

  const target = parseAllowedUrl(new URL(req.url).searchParams.get('url') ?? '');
  if (!target) return reply(400, { error: 'bad_url', message: 'Kein öffentlicher Instagram-Beitrag (/p/, /reel/, /tv/).' });

  let html = '';
  try {
    const res = await fetch(target, {
      headers: { 'User-Agent': UA, Accept: 'text/html', 'Accept-Language': 'de-DE,de;q=0.9,en;q=0.8' },
      redirect: 'follow',
      signal: AbortSignal.timeout(10_000),
    });
    if (res.url.includes('/accounts/login')) {
      return reply(502, { error: 'login_required', message: 'Instagram verlangt eine Anmeldung.' });
    }
    if (!res.ok) return reply(502, { error: 'http_' + res.status, message: `Instagram antwortet mit Status ${res.status}.` });
    html = await res.text();
  } catch (e) {
    return reply(502, { error: 'fetch_failed', message: 'Instagram nicht erreichbar: ' + String(e) });
  }

  const meta = extractMeta(html);
  if (!meta.caption && !meta.title) {
    return reply(502, { error: 'no_data', message: 'Keine Beschreibung gefunden (Post privat oder Seite geblockt).' });
  }

  let imageDataUrl = '';
  if (meta.image) {
    try {
      const img = await fetch(meta.image, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8_000) });
      const buf = new Uint8Array(await img.arrayBuffer());
      if (img.ok && buf.length > 0 && buf.length <= MAX_IMAGE_BYTES) {
        imageDataUrl = `data:${img.headers.get('content-type') ?? 'image/jpeg'};base64,${toBase64(buf)}`;
      }
    } catch {
      // Bild ist optional
    }
  }

  return reply(200, { caption: meta.caption, title: meta.title, imageDataUrl });
});
