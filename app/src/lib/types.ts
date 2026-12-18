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
