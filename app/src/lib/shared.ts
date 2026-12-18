// Verarbeitet den Text, den der iPhone-Kurzbefehl aus der Instagram-Seite holt (og:description).
// Der Kurzbefehl hängt ihn als Base64 an die Adresse: …/smacznego/?url=<Link>#t=<Base64>

const NAMED: Record<string, string> = { quot: '"', amp: '&', lt: '<', gt: '>', apos: "'", nbsp: ' ' };

export function decodeEntities(s: string): string {
  return s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (m, dec, hex, name) => {
    try {
      if (dec) return String.fromCodePoint(parseInt(dec, 10));
      if (hex) return String.fromCodePoint(parseInt(hex, 16));
      return NAMED[String(name).toLowerCase()] ?? m;
    } catch {
      return m;
    }
  });
}

export function decodeBase64Utf8(input: string): string {
  try {
    let b64 = input;
    try { b64 = decodeURIComponent(input); } catch { /* war nicht kodiert */ }
    b64 = b64.replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '');
    const bin = atob(b64);
    return new TextDecoder('utf-8').decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  } catch {
    return '';
  }
}

// og:description hat die Form: `1.234 Likes, 56 Kommentare - name am 1. Dezember 2026: „Text“.`
export function cleanInstagramText(raw: string): string {
  let t = decodeEntities(raw).replace(/\r\n?/g, '\n').trim();
  t = t.replace(
    /^[^"“„\n]{0,250}?\b(?:likes?|gefällt|kommentare?|comments?)\b[^"“„\n]{0,250}?:\s*["“„]?/i,
    '',
  );
  t = t.replace(/["“”]\.?\s*$/, '').trim();
  return t;
}

// Liest `#t=<Base64>` aus der Adresszeile.
export function readSharedTextFromHash(hash: string): string {
  const m = hash.match(/^#?(?:t|text)=(.+)$/);
  return m ? cleanInstagramText(decodeBase64Utf8(m[1])) : '';
}
