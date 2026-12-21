// Lädt die neueste veröffentlichte Version. GitHub Pages erlaubt dem Browser, die Seite bis zu 10 Minuten
// zwischenzuspeichern. Deshalb zuerst die Startseite am Zwischenspeicher vorbei neu holen, dann neu laden.
export async function reloadLatest(): Promise<void> {
  try {
    await fetch(window.location.origin + window.location.pathname.split('/').slice(0, 2).join('/') + '/', { cache: 'reload' });
  } catch {
    // ohne Netz einfach normal neu laden
  }
  window.location.reload();
}
