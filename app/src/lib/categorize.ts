// Schlägt Kategorie und Ernährungsform aus dem Rezepttext vor. Reine Stichwort-Heuristik:
// Das Ergebnis ist ein Vorschlag und im Formular änderbar.

export const CATEGORIES = [
  'Frühstück', 'Hauptgericht', 'Suppe', 'Salat', 'Snack', 'Dessert', 'Gebäck', 'Getränk',
] as const;

export const CATEGORY_EMOJI: Record<string, string> = {
  Frühstück: '🥞', Hauptgericht: '🍝', Suppe: '🍲', Salat: '🥗',
  Snack: '🥨', Dessert: '🍰', Gebäck: '🥐', Getränk: '🥤',
};

// Farbe je Kategorie: kräftig für Flächen (Platzhalter), weich für Schilder.
export const CATEGORY_STYLE: Record<string, { strong: string; soft: string; ink: string }> = {
  Frühstück: { strong: '#FFB321', soft: '#FFF1CC', ink: '#7A4E00' },
  Hauptgericht: { strong: '#E5384F', soft: '#FFE3E7', ink: '#A51E32' },
  Suppe: { strong: '#FF7A45', soft: '#FFE6D9', ink: '#9A3F10' },
  Salat: { strong: '#2F9E6B', soft: '#DDF3E6', ink: '#1B6B47' },
  Snack: { strong: '#8E5BD6', soft: '#EEE3FF', ink: '#5B2EA6' },
  Dessert: { strong: '#E8559A', soft: '#FFE1F0', ink: '#A3195F' },
  Gebäck: { strong: '#C98A4B', soft: '#F8E7D3', ink: '#7A4A1C' },
  Getränk: { strong: '#2BA3C4', soft: '#D9F1F8', ink: '#0F647C' },
};
export const DEFAULT_STYLE = { strong: '#B9A9BD', soft: '#F1EAF3', ink: '#5C4B61' };
// Eigene Kategorien bekommen eine feste Farbe aus dem Namen.
const EXTRA_STYLES = [
  { strong: '#3F7CE0', soft: '#DEEBFF', ink: '#1E4A99' },
  { strong: '#D6A100', soft: '#FFF4C7', ink: '#6E5400' },
  { strong: '#1FA58C', soft: '#D8F5EE', ink: '#0F6B5A' },
  { strong: '#C2437A', soft: '#FFE0EE', ink: '#7D1E4C' },
  { strong: '#6E7BD8', soft: '#E4E7FF', ink: '#323E96' },
];
export const styleOf = (category: string) => {
  if (!category) return DEFAULT_STYLE;
  if (CATEGORY_STYLE[category]) return CATEGORY_STYLE[category];
  let h = 0;
  for (const ch of category) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return EXTRA_STYLES[h % EXTRA_STYLES.length];
};

const RULES: [string, RegExp][] = [
  ['Getränk', /smoothie|cocktail|limonade|drink|latte|\bshake\b|spritz|punsch|eistee/],
  ['Suppe', /suppe|eintopf|brühe|bouillon|chili con|\bcurry-suppe/],
  ['Salat', /salat/],
  ['Frühstück', /frühstück|pancake|pfannkuchen|porridge|overnight|müsli|granola|rührei|french toast|shakshuka|brunch/],
  ['Dessert', /dessert|nachtisch|kuchen|torte|\beis\b|eiscreme|mousse|pudding|brownie|cookie|keks|muffin|tiramisu|cheesecake|crumble|panna cotta|süßspeise/],
  ['Gebäck', /\bbrot\b|brötchen|focaccia|croissant|zopf|baguette|\bbrezel|laugen|hefeteig/],
  ['Snack', /snack|\bdip\b|chips|fingerfood|riegel|hummus|bällchen|häppchen|popcorn/],
];

const MEAT = /fleisch|hack|hähnchen|hühnchen|huhn|pute|truthahn|rind|schwein|speck|schinken|wurst|salami|lamm|chicken|bacon|beef|steak|gulasch|bratwurst|leberkäse|ente\b/;
const FISH = /lachs|thunfisch|fisch|garnele|shrimp|kabeljau|forelle|meeresfrüchte|scampi|sardine|hering/;

export type Suggestion = { category: string; diet: string };

export function categorize(input: { title: string; ingredients: string; steps: string; text?: string }): Suggestion {
  const all = `${input.title}\n${input.ingredients}\n${input.steps}\n${input.text ?? ''}`.toLocaleLowerCase('de');

  let category = '';
  for (const [name, re] of RULES) {
    if (re.test(all)) { category = name; break; }
  }
  if (!category && input.ingredients.trim()) category = 'Hauptgericht';

  const ing = `${input.title}\n${input.ingredients}`.toLocaleLowerCase('de');
  let diet = '';
  if (/\bvegan/.test(all)) diet = 'vegan';
  else if (MEAT.test(ing)) diet = 'Fleisch';
  else if (FISH.test(ing)) diet = 'Fisch';
  else if (/vegetarisch/.test(all) || input.ingredients.trim()) diet = 'vegetarisch';

  return { category, diet };
}

// Entfernt Tracking-Parameter, damit gleiche Links gleich aussehen.
export function cleanInstagramUrl(raw: string): string {
  const m = raw.match(/https?:\/\/[^\s]+/);
  if (!m) return '';
  try {
    const u = new URL(m[0]);
    ['igsh', 'igshid', 'utm_source', 'utm_medium', 'utm_campaign'].forEach((k) => u.searchParams.delete(k));
    return u.toString().replace(/\?$/, '');
  } catch {
    return m[0];
  }
}

export const isInstagramUrl = (s: string) => /^https?:\/\/(www\.)?instagram\.com\//i.test(s.trim());

// Zeit nur, wenn sie ausdrücklich als Gesamtzeit genannt ist (Zeiten einzelner Schritte zählen nicht).
export function extractTimes(text: string): { minutes: number | null; servings: number | null } {
  const t = text.toLocaleLowerCase('de');
  const min = t.match(/(?:zubereitungszeit|gesamtzeit|kochzeit|dauer|zeit)\D{0,15}(\d{1,3})\s*(?:min\b|min\.|minuten)/);
  const sv = t.match(/(\d{1,2})\s*(?:portionen|personen)/);
  return { minutes: min ? parseInt(min[1], 10) : null, servings: sv ? parseInt(sv[1], 10) : null };
}
