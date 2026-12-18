import { IG_FUNCTION_URL } from '../config';

export type FetchedPost = { caption: string; title: string; imageDataUrl: string };

export const instagramFetchEnabled = IG_FUNCTION_URL.length > 0;

// Fragt die Supabase-Funktion nach Beschreibung und Bild eines Instagram-Beitrags.
export async function fetchInstagramPost(url: string): Promise<FetchedPost> {
  if (!instagramFetchEnabled) throw new Error('Funktion nicht eingerichtet.');
  let res: Response;
  try {
    res = await fetch(`${IG_FUNCTION_URL}?url=${encodeURIComponent(url)}`);
  } catch {
    throw new Error('Keine Verbindung zum Server.');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.message || `Fehler ${res.status}`);
  return { caption: body.caption ?? '', title: body.title ?? '', imageDataUrl: body.imageDataUrl ?? '' };
}
