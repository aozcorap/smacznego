// Kennung dieser Version (wird beim Bauen eingesetzt; lokal „dev“).
export const BUILD_ID: string = process.env.EXPO_PUBLIC_BUILD_ID ?? 'dev';

// Erster Pfadteil der Seite (bei GitHub Pages „/smacznego“).
const base = (): string => '/' + window.location.pathname.split('/')[1];

// Fragt die veröffentlichte Kennung ab. true = es gibt eine andere (neuere) Version. Ohne Netz oder lokal: false.
export async function newVersionAvailable(): Promise<boolean> {
  if (BUILD_ID === 'dev') return false;
  try {
    const res = await fetch(`${window.location.origin}${base()}/version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return false;
    const { id } = (await res.json()) as { id?: string };
    return Boolean(id) && id !== BUILD_ID;
  } catch {
    return false;
  }
}

// Lädt die neueste veröffentlichte Version. GitHub Pages erlaubt dem Browser, die Seite bis zu 10 Minuten
// zwischenzuspeichern. Deshalb zuerst die Startseite am Zwischenspeicher vorbei neu holen, dann neu laden.
export async function reloadLatest(): Promise<void> {
  try {
    await fetch(window.location.origin + base() + '/', { cache: 'reload' });
  } catch {
    // ohne Netz einfach normal neu laden
  }
  window.location.reload();
}
