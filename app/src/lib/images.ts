import { Directory, File, Paths } from 'expo-file-system';

// Der Bild-Picker liefert eine Datei im Cache, die iOS jederzeit löschen darf.
// Deshalb kopieren wir das Bild in den Dokumente-Ordner der App.
export async function persistImage(sourceUri: string): Promise<string> {
  const dir = new Directory(Paths.document, 'images');
  dir.create({ idempotent: true });
  const ext = sourceUri.split('.').pop()?.split('?')[0] || 'jpg';
  const target = new File(dir, `${Date.now()}.${ext}`);
  new File(sourceUri).copy(target);
  return target.uri;
}
