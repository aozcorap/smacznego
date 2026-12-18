import type { RecipeInput } from './recipes';

// Heuristik für Instagram-Captions. Erkennt Abschnitte "Zutaten" und "Zubereitung"/"Anleitung".
// Ist bewusst simpel: Das Ergebnis wird im Formular angezeigt und kann korrigiert werden.
// Instagram liefert den Text über die Vorschau oft ohne Zeilenumbrüche. Dann Abschnitte wieder trennen.
function unflatten(text: string): string {
  if (text.includes('\n')) return text;
  return text
    .replace(/\s*(Zutaten|Zubereitung|Anleitung)\s*:?\s*/gi, '\n$1:\n')
    .replace(/\s+(?=[-•*✓▪◦]\s)/gu, '\n')
    .replace(/\s+(?=\d+[.)]\s+\S)/g, '\n')
    .replace(/\s+((?:#[\p{L}\d_]+\s*)+)$/u, '\n$1');
}

export function parseCaption(input: string): Partial<RecipeInput> {
  const text = unflatten(input);
  const lines = text.split('\n').map((l) => l.trim());
  // Für die Überschriften-Erkennung Emoji/Sonderzeichen am Zeilenanfang ignorieren ("🧅 Zutaten").
  const bare = (l: string) => l.replace(/^[^\p{L}\d#]+/u, '');

  const ingredientsHeader = lines.findIndex((l) => /^zutaten\b/i.test(bare(l)));
  const stepsHeader = lines.findIndex((l, i) => i > ingredientsHeader && /^(zubereitung|anleitung|so geht)/i.test(bare(l)));

  const title = lines.find((l) => l.length > 0 && !/^(zutaten|zubereitung|anleitung)/i.test(bare(l))) ?? '';

  const clean = (l: string) => l.replace(/^[-•*·✓▪◦]+\s*/u, '').replace(/^\d+[.)]\s+/, '').trim();
  const isHashtagLine = (l: string) => /^(#[\p{L}\d_]+\s*)+$/u.test(l);

  let ingredients: string[] = [];
  if (ingredientsHeader >= 0) {
    const end = stepsHeader > ingredientsHeader ? stepsHeader : lines.length;
    ingredients = lines.slice(ingredientsHeader + 1, end).filter((l) => l && !isHashtagLine(l)).map(clean);
  }

  let steps: string[] = [];
  if (stepsHeader >= 0) {
    steps = lines.slice(stepsHeader + 1).filter((l) => l && !isHashtagLine(l)).map(clean);
  }

  const tags = Array.from(new Set((text.match(/#[\p{L}\d_]+/gu) ?? []).map((t) => t.slice(1))));

  return {
    title: title.replace(/^[^\p{L}\d]+/u, '').slice(0, 80),
    ingredients: ingredients.join('\n'),
    steps: steps.join('\n'),
    tags: tags.join(', '),
  };
}
