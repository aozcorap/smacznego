import { useCallback, useState } from 'react';
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { deleteRecipe, getRecipe, Recipe } from '../../lib/recipes';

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
    return <Text style={styles.missing}>Rezept nicht gefunden.</Text>;
  }

  const confirmDelete = () => {
    Alert.alert('Rezept löschen?', recipe.title, [
      { text: 'Abbrechen', style: 'cancel' },
      {
        text: 'Löschen',
        style: 'destructive',
        onPress: () => {
          deleteRecipe(recipe.id);
          router.back();
        },
      },
    ]);
  };

  const ingredients = recipe.ingredients.split('\n').filter(Boolean);
  const steps = recipe.steps.split('\n').filter(Boolean);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {recipe.imageUri ? <Image source={{ uri: recipe.imageUri }} style={styles.image} /> : null}
      <Text style={styles.title}>{recipe.title}</Text>

      <Text style={styles.meta}>
        {[recipe.servings ? `${recipe.servings} Portionen` : null, recipe.minutes ? `${recipe.minutes} Min.` : null]
          .filter(Boolean)
          .join(' · ')}
      </Text>

      {recipe.sourceUrl ? (
        <Text style={styles.link} onPress={() => Linking.openURL(recipe.sourceUrl)}>
          Original-Post öffnen
        </Text>
      ) : null}

      {ingredients.length > 0 && (
        <>
          <Text style={styles.section}>Zutaten</Text>
          {ingredients.map((x, i) => (
            <Text key={i} style={styles.item}>• {x}</Text>
          ))}
        </>
      )}

      {steps.length > 0 && (
        <>
          <Text style={styles.section}>Zubereitung</Text>
          {steps.map((x, i) => (
            <Text key={i} style={styles.item}>{i + 1}. {x}</Text>
          ))}
        </>
      )}

      {recipe.tags ? <Text style={styles.tags}>{recipe.tags}</Text> : null}
      {recipe.notes ? (
        <>
          <Text style={styles.section}>Notizen</Text>
          <Text style={styles.item}>{recipe.notes}</Text>
        </>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          style={[styles.button, styles.buttonPrimary]}
          onPress={() => router.push({ pathname: '/recipe/form', params: { id: String(recipe.id) } })}
        >
          <Text style={styles.buttonTextPrimary}>Bearbeiten</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.buttonDanger]} onPress={confirmDelete}>
          <Text style={styles.buttonTextDanger}>Löschen</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16, paddingBottom: 48 },
  missing: { padding: 24, textAlign: 'center' },
  image: { width: '100%', height: 220, borderRadius: 12, marginBottom: 12 },
  title: { fontSize: 24, fontWeight: '700' },
  meta: { color: '#666', marginTop: 4 },
  link: { color: '#2e7d32', marginTop: 8, textDecorationLine: 'underline' },
  section: { fontSize: 18, fontWeight: '600', marginTop: 20, marginBottom: 6 },
  item: { fontSize: 16, lineHeight: 24 },
  tags: { color: '#2e7d32', marginTop: 16 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 28 },
  button: { flex: 1, padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonPrimary: { backgroundColor: '#2e7d32' },
  buttonTextPrimary: { color: '#fff', fontWeight: '600' },
  buttonDanger: { borderWidth: 1, borderColor: '#c62828' },
  buttonTextDanger: { color: '#c62828', fontWeight: '600' },
});
