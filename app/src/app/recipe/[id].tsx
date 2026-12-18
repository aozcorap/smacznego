import { useCallback, useState } from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { deleteRecipe, getRecipe, Recipe } from '../../lib/recipes';
import { confirmDelete } from '../../lib/dialog';
import { CATEGORY_EMOJI } from '../../lib/categorize';
import { Button, Card, Chip, Page } from '../../components/ui';
import { colors, radius } from '../../theme';

export default function RecipeDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = Number(id);
  const [recipe, setRecipe] = useState<Recipe | null>(null);

  useFocusEffect(
    useCallback(() => {
      setRecipe(getRecipe(recipeId));
    }, [recipeId]),
  );

  if (!recipe) {
    return <Page><Text style={styles.missing}>Rezept nicht gefunden.</Text></Page>;
  }

  const askDelete = () =>
    confirmDelete('Rezept löschen?', recipe.title, () => {
      deleteRecipe(recipe.id);
      router.canGoBack() ? router.back() : router.replace('/');
    });

  const ingredients = recipe.ingredients.split('\n').filter(Boolean);
  const steps = recipe.steps.split('\n').filter(Boolean);
  const tags = recipe.tags.split(',').map((t) => t.trim()).filter(Boolean);
  const meta = [recipe.servings ? `${recipe.servings} Portionen` : '', recipe.minutes ? `${recipe.minutes} Min.` : '']
    .filter(Boolean).join(' · ');

  return (
    <Page>
      <ScrollView contentContainerStyle={styles.content}>
        {recipe.imageUri ? (
          <Image source={{ uri: recipe.imageUri }} style={styles.hero} />
        ) : (
          <View style={[styles.hero, styles.heroPlaceholder]}>
            <Text style={styles.heroEmoji}>{CATEGORY_EMOJI[recipe.category] ?? '🍽️'}</Text>
          </View>
        )}

        <Text style={styles.title}>{recipe.title}</Text>
        {meta ? <Text style={styles.meta}>{meta}</Text> : null}

        {(recipe.category || tags.length > 0) && (
          <View style={styles.chipRow}>
            {recipe.category ? <Chip label={recipe.category} active /> : null}
            {tags.map((t) => <Chip key={t} label={t} />)}
          </View>
        )}

        {recipe.sourceUrl ? (
          <View style={{ marginTop: 16 }}>
            <Button title="Zum Instagram-Post" variant="secondary" onPress={() => Linking.openURL(recipe.sourceUrl)} />
          </View>
        ) : null}

        {ingredients.length > 0 && (
          <Card style={styles.section}>
            <Text style={styles.h2}>Zutaten</Text>
            {ingredients.map((x, i) => <Text key={i} style={styles.line}>•  {x}</Text>)}
          </Card>
        )}

        {steps.length > 0 && (
          <Card style={styles.section}>
            <Text style={styles.h2}>Zubereitung</Text>
            {steps.map((x, i) => <Text key={i} style={styles.line}>{i + 1}.  {x}</Text>)}
          </Card>
        )}

        {recipe.notes ? (
          <Card style={styles.section}>
            <Text style={styles.h2}>Notizen</Text>
            <Text style={styles.line}>{recipe.notes}</Text>
          </Card>
        ) : null}

        <View style={styles.actions}>
          <View style={{ flex: 1 }}>
            <Button title="Bearbeiten" onPress={() => router.push({ pathname: '/recipe/form', params: { id: String(recipe.id) } })} />
          </View>
          <View style={{ flex: 1 }}>
            <Button title="Löschen" variant="danger" onPress={askDelete} />
          </View>
        </View>
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 56 },
  missing: { padding: 24, textAlign: 'center', color: colors.muted },
  hero: { width: '100%', height: 220, borderRadius: radius.lg },
  heroPlaceholder: { backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  heroEmoji: { fontSize: 72 },
  title: { fontSize: 28, fontWeight: '800', color: colors.ink, marginTop: 18, letterSpacing: -0.3 },
  meta: { fontSize: 15, color: colors.muted, marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  section: { marginTop: 16 },
  h2: { fontSize: 18, fontWeight: '700', color: colors.ink, marginBottom: 8 },
  line: { fontSize: 16, lineHeight: 26, color: colors.ink },
  actions: { flexDirection: 'row', gap: 12, marginTop: 28 },
});
