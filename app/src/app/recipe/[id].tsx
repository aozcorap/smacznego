import { useCallback, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { deleteRecipe, getRecipe, syncAll, toggleFavorite } from '../../lib/recipes';
import type { Recipe } from '../../lib/types';
import { confirmDelete } from '../../lib/dialog';
import { CATEGORY_EMOJI, styleOf } from '../../lib/categorize';
import { tagsOf } from '../../lib/search';
import { goBack } from '../../lib/nav';
import { Button, Card, IconButton, Page, Pill, SectionTitle } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { T } from '../../components/T';
import { CookMode } from '../../components/CookMode';
import { colors, radius, shadow } from '../../theme';

export default function RecipeDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipeId = Number(id);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [cooking, setCooking] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setRecipe(getRecipe(recipeId));
      if (!getRecipe(recipeId)) syncAll().then(() => setRecipe(getRecipe(recipeId))); // z. B. Link auf neuem Gerät
    }, [recipeId]),
  );

  if (!recipe) {
    return (
      <Page>
        <View style={styles.topBar}><IconButton icon="back" label="Zurück" onPress={goBack} /></View>
        <T style={styles.missing}>Rezept nicht gefunden.</T>
      </Page>
    );
  }

  const st = styleOf(recipe.category);
  const ingredients = recipe.ingredients.split('\n').filter(Boolean);
  const steps = recipe.steps.split('\n').filter(Boolean);
  const tags = tagsOf(recipe);

  const askDelete = () =>
    confirmDelete('Rezept löschen?', recipe.title, () => {
      deleteRecipe(recipe.id);
      goBack();
    });

  const onFavorite = () => {
    toggleFavorite(recipe.id);
    setRecipe(getRecipe(recipe.id));
  };

  return (
    <Page>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          {recipe.imageUri ? (
            <Image source={{ uri: recipe.imageUri }} style={styles.heroImage} resizeMode="cover" />
          ) : (
            <View style={[styles.heroImage, styles.heroPlaceholder, { backgroundColor: st.strong }]}>
              <T style={styles.heroEmoji}>{CATEGORY_EMOJI[recipe.category] ?? '🍽️'}</T>
            </View>
          )}
          <View style={styles.shade} />
          <View style={styles.topBarOverlay}>
            <IconButton icon="back" label="Zurück" onPress={goBack} />
            <IconButton
              icon="heart" active={recipe.favorite} onPress={onFavorite}
              label={recipe.favorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten'}
            />
          </View>
        </View>

        <View style={styles.head}>
          <T display style={styles.title}>{recipe.title}</T>
          <View style={styles.pills}>
            {recipe.category ? <Pill label={recipe.category} bg={st.soft} fg={st.ink} /> : null}
            {tags.map((t) => <Pill key={t} label={t} bg={colors.primarySoft} fg={colors.primaryDark} />)}
            {recipe.minutes ? <Pill label={`${recipe.minutes} Min.`} bg={colors.primarySoft} fg={colors.primaryDark} icon="clock" /> : null}
            {recipe.servings ? <Pill label={`${recipe.servings} Portionen`} bg={colors.primarySoft} fg={colors.primaryDark} icon="people" /> : null}
          </View>
          {steps.length > 0 && (
            <View style={{ marginTop: 16 }}>
              <Button title="Jetzt kochen" icon="play" onPress={() => setCooking(true)} />
            </View>
          )}
          {recipe.sourceUrl ? (
            <View style={{ marginTop: 16 }}>
              <Button title="Zum Instagram-Post" icon="open" variant="secondary" onPress={() => Linking.openURL(recipe.sourceUrl)} />
            </View>
          ) : null}
        </View>

        {ingredients.length > 0 && (
          <Card style={styles.section}>
            <SectionTitle>Zutaten</SectionTitle>
            {ingredients.map((x, i) => (
              <Pressable key={i} style={styles.ingredient} onPress={() => setDone({ ...done, [i]: !done[i] })}>
                <View style={[styles.box, done[i] && styles.boxDone]}>
                  {done[i] ? <Icon name="check" size={16} color="#fff" /> : null}
                </View>
                <T style={[styles.ingredientText, done[i] && styles.struck]}>{x}</T>
              </Pressable>
            ))}
          </Card>
        )}

        {steps.length > 0 && (
          <Card style={styles.section}>
            <SectionTitle>Zubereitung</SectionTitle>
            {steps.map((x, i) => (
              <View key={i} style={styles.step}>
                <View style={styles.stepNo}><T display style={styles.stepNoText}>{i + 1}</T></View>
                <T style={styles.stepText}>{x}</T>
              </View>
            ))}
          </Card>
        )}

        {recipe.notes ? (
          <Card style={styles.section}>
            <SectionTitle>Notizen</SectionTitle>
            <T style={styles.stepText}>{recipe.notes}</T>
          </Card>
        ) : null}

        <View style={styles.actions}>
          <View style={{ flex: 1 }}>
            <Button title="Bearbeiten" icon="edit" onPress={() => router.push({ pathname: '/recipe/form', params: { id: String(recipe.id) } })} />
          </View>
          <View style={{ flex: 1 }}>
            <Button title="Löschen" icon="trash" variant="danger" onPress={askDelete} />
          </View>
        </View>
      </ScrollView>
      {cooking && <CookMode title={recipe.title} steps={steps} ingredients={ingredients} onClose={() => setCooking(false)} />}
    </Page>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 56 },
  topBar: { padding: 16 },
  missing: { padding: 24, textAlign: 'center', color: colors.muted },
  hero: { margin: 16, marginBottom: 0, borderRadius: radius.xl, overflow: 'hidden', ...shadow },
  heroImage: { width: '100%', height: 320 },
  heroPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  heroEmoji: { fontSize: 96 },
  shade: {
    position: 'absolute', left: 0, right: 0, top: 0, height: 110,
    backgroundImage: 'linear-gradient(to bottom, rgba(42,26,46,0.45), rgba(42,26,46,0))',
  } as object,
  topBarOverlay: { position: 'absolute', top: 14, left: 14, right: 14, flexDirection: 'row', justifyContent: 'space-between' },
  head: { paddingHorizontal: 16, paddingTop: 22 },
  title: { fontSize: 32, lineHeight: 36, fontWeight: '800', letterSpacing: -0.6 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  section: { marginHorizontal: 16, marginTop: 18 },
  ingredient: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  box: {
    width: 24, height: 24, borderRadius: 8, borderWidth: 2, borderColor: colors.line,
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff',
  },
  boxDone: { backgroundColor: colors.basil, borderColor: colors.basil },
  ingredientText: { flex: 1, fontSize: 17, lineHeight: 24 },
  struck: { textDecorationLine: 'line-through', color: colors.muted },
  step: { flexDirection: 'row', gap: 14, paddingVertical: 10, alignItems: 'flex-start' },
  stepNo: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primarySoft,
    alignItems: 'center', justifyContent: 'center', marginTop: 1,
  },
  stepNoText: { fontSize: 15, fontWeight: '800', color: colors.primaryDark },
  stepText: { flex: 1, fontSize: 17, lineHeight: 26 },
  actions: { flexDirection: 'row', gap: 12, marginHorizontal: 16, marginTop: 28 },
});

