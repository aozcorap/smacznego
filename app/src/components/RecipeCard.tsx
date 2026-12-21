import { Image, Pressable, StyleSheet, View } from 'react-native';
import { T } from './T';
import { Icon } from './Icon';
import { IconButton, Pill } from './ui';
import { CATEGORY_EMOJI, styleOf } from '../lib/categorize';
import type { Recipe } from '../lib/types';
import { colors, radius, shadow } from '../theme';

export function RecipeCard({
  recipe, width, onOpen, onFavorite,
}: { recipe: Recipe; width: number; onOpen: () => void; onFavorite: () => void }) {
  const st = styleOf(recipe.category);
  const imageHeight = Math.round(width * 1.05);
  return (
    <Pressable onPress={onOpen} style={({ pressed }) => [styles.card, { width }, pressed && { transform: [{ scale: 0.985 }] }]}>
      <View style={{ width, height: imageHeight }}>
        {recipe.imageUri ? (
          <Image source={{ uri: recipe.imageUri }} style={{ width, height: imageHeight }} resizeMode="cover" />
        ) : (
          <View style={[styles.placeholder, { width, height: imageHeight, backgroundColor: st.strong }]}>
            <T style={styles.emoji}>{CATEGORY_EMOJI[recipe.category] ?? '🍽️'}</T>
          </View>
        )}
        <View style={styles.heart}>
          <IconButton
            icon="heart" size={36} active={recipe.favorite} onPress={onFavorite}
            label={recipe.favorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten'}
          />
        </View>
        {recipe.category ? (
          <View style={styles.category}>
            <Pill label={recipe.category} bg={st.soft} fg={st.ink} />
          </View>
        ) : null}
      </View>
      <View style={styles.body}>
        <T display numberOfLines={2} style={styles.title}>{recipe.title}</T>
        <View style={styles.meta}>
          {recipe.minutes ? (
            <View style={styles.metaItem}>
              <Icon name="clock" size={14} color={colors.muted} />
              <T style={styles.metaText}>{recipe.minutes} Min.</T>
            </View>
          ) : null}
          {recipe.servings ? (
            <View style={styles.metaItem}>
              <Icon name="people" size={14} color={colors.muted} />
              <T style={styles.metaText}>{recipe.servings}</T>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.lg, overflow: 'hidden', ...shadow },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 64 },
  heart: { position: 'absolute', top: 10, right: 10 },
  category: { position: 'absolute', left: 10, bottom: 10 },
  body: { padding: 14, gap: 8 },
  title: { fontSize: 17, lineHeight: 22, fontWeight: '700', minHeight: 44 },
  meta: { flexDirection: 'row', gap: 14, minHeight: 18 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 13, color: colors.muted, fontWeight: '600' },
});
