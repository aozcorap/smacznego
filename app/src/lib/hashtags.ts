// Hashtags gehören nur zum Instagram-Post und werden in Smacznego nicht gespeichert.
const DIETS = ['vegan', 'vegetarisch', 'Fleisch', 'Fisch'];

// Entfernt #Wörter (nicht "#1") und räumt Leerzeichen und leere Zeilen auf.
export function stripHashtags(text: string): string {
  const out: string[] = [];
  for (const line of text.split('\n')) {
    const cleaned = line.replace(/(^|\s)#[\p{L}_][\p{L}\d_]*/gu, '$1').replace(/[ \t]{2,}/g, ' ').trim();
    if (cleaned || !line.trim().startsWith('#')) out.push(cleaned); // reine Hashtag-Zeilen fallen weg
  }
  return out.join('\n').trim();
}

// Vom Feld „tags“ bleibt nur die Ernährungsform übrig (vegan, vegetarisch, Fleisch, Fisch).
export function onlyDiets(tags: string): string {
  return tags
    .split(',')
    .map((t) => t.trim())
    .filter((t) => DIETS.some((d) => d.toLocaleLowerCase('de') === t.toLocaleLowerCase('de')))
    .join(', ');
}
