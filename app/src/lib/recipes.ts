import { db } from './db';

export type RecipeInput = {
  title: string;
  sourceUrl: string;
  imageUri: string;
  servings: number | null;
  minutes: number | null;
  ingredients: string; // eine Zeile pro Zutat
  steps: string; // eine Zeile pro Schritt
  tags: string; // komma-getrennt
  notes: string;
};

export type Recipe = RecipeInput & { id: number; createdAt: string };

type Row = {
  id: number;
  title: string;
  source_url: string;
  image_uri: string;
  servings: number | null;
  minutes: number | null;
  ingredients: string;
  steps: string;
  tags: string;
  notes: string;
  created_at: string;
};

const fromRow = (r: Row): Recipe => ({
  id: r.id,
  title: r.title,
  sourceUrl: r.source_url,
  imageUri: r.image_uri,
  servings: r.servings,
  minutes: r.minutes,
  ingredients: r.ingredients,
  steps: r.steps,
  tags: r.tags,
  notes: r.notes,
  createdAt: r.created_at,
});

export function listRecipes(search = ''): Recipe[] {
  const rows = db.getAllSync<Row>('SELECT * FROM recipes ORDER BY created_at DESC, id DESC');
  const all = rows.map(fromRow);
  const q = search.trim().toLocaleLowerCase('de');
  if (!q) return all;
  // Filter in JS, weil SQLite LIKE Umlaute (Ä/ä) nicht gleichsetzt.
  return all.filter((r) => `${r.title}\n${r.ingredients}\n${r.tags}`.toLocaleLowerCase('de').includes(q));
}

export function getRecipe(id: number): Recipe | null {
  const row = db.getFirstSync<Row>('SELECT * FROM recipes WHERE id = ?', [id]);
  return row ? fromRow(row) : null;
}

export function insertRecipe(i: RecipeInput): number {
  const res = db.runSync(
    `INSERT INTO recipes (title, source_url, image_uri, servings, minutes, ingredients, steps, tags, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [i.title, i.sourceUrl, i.imageUri, i.servings, i.minutes, i.ingredients, i.steps, i.tags, i.notes],
  );
  return res.lastInsertRowId;
}

export function updateRecipe(id: number, i: RecipeInput): void {
  db.runSync(
    `UPDATE recipes SET title = ?, source_url = ?, image_uri = ?, servings = ?, minutes = ?,
     ingredients = ?, steps = ?, tags = ?, notes = ? WHERE id = ?`,
    [i.title, i.sourceUrl, i.imageUri, i.servings, i.minutes, i.ingredients, i.steps, i.tags, i.notes, id],
  );
}

export function deleteRecipe(id: number): void {
  db.runSync('DELETE FROM recipes WHERE id = ?', [id]);
}
