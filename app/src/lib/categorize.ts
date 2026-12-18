// Schlägt Kategorie und Ernährungsform aus dem Rezepttext vor. Reine Stichwort-Heuristik:
// Das Ergebnis ist ein Vorschlag und im Formular änderbar.

export const CATEGORIES = [
  'Frühstück', 'Hauptgericht', 'Suppe', 'Salat', 'Snack', 'Dessert', 'Gebäck', 'Getränk',
] as const;

export const CATEGORY_EMOJI: Record<string, string> = {
  Frühstück: '🥞', Hauptgericht: '🍝', Suppe: '🍲', Salat: '🥗',
  Snack: '🥨', Dessert: '🍰', Gebäck: '🥐', Getränk: '🥤',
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
