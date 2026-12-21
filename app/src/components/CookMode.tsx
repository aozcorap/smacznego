import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { keepAwake } from '../lib/wakeLock';
import { Button } from './ui';
import { Icon } from './Icon';
import { T } from './T';
import { colors } from '../theme';

// Vollbild-Kochmodus: ein Schritt groß, vor und zurück blättern, Bildschirm bleibt an.
export function CookMode({
  title, steps, ingredients, onClose,
}: { title: string; steps: string[]; ingredients: string[]; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const [awake, setAwake] = useState<boolean | null>(null);

  useEffect(() => keepAwake(setAwake), []);

  const last = i === steps.length - 1;

  return (
    <View style={styles.overlay}>
      <View style={styles.top}>
        <Pressable onPress={onClose} accessibilityLabel="Kochmodus beenden" style={styles.iconBtn}>
          <Icon name="close" size={26} color={colors.ink} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <T numberOfLines={1} style={styles.title}>{title}</T>
          <T style={styles.progressText}>
            {showIngredients ? 'Zutaten' : `Schritt ${i + 1} von ${steps.length}`}
          </T>
        </View>
        {ingredients.length > 0 && (
          <Pressable onPress={() => setShowIngredients(!showIngredients)} style={styles.ingBtn} accessibilityLabel="Zutaten ein- oder ausblenden">
            <T style={styles.ingBtnText}>{showIngredients ? 'Schritte' : 'Zutaten'}</T>
          </Pressable>
        )}
      </View>

      <View style={styles.bar}>
        <View style={[styles.barFill, { width: `${((i + 1) / steps.length) * 100}%` }]} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.body}>
        {showIngredients ? (
          ingredients.map((x, k) => <T key={k} style={styles.ingredient}>• {x}</T>)
        ) : (
          <T style={styles.step}>{steps[i]}</T>
        )}
      </ScrollView>

      {awake === false && (
        <T style={styles.warn}>Der Bildschirm bleibt auf diesem Gerät eventuell nicht von selbst an.</T>
      )}

      <View style={styles.nav}>
        <View style={{ flex: 1 }}>
          <Button title="Zurück" variant="secondary" onPress={() => setI(Math.max(0, i - 1))} disabled={i === 0} />
        </View>
        <View style={{ flex: 2 }}>
          <Button
            title={last ? 'Fertig' : 'Nächster Schritt'}
            onPress={() => (last ? onClose() : setI(i + 1))}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100,
    backgroundColor: colors.bg, alignItems: 'center',
  } as object,
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, width: '100%', maxWidth: 720 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '800', color: colors.ink },
  progressText: { fontSize: 14, color: colors.muted, fontWeight: '600' },
  ingBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: colors.primarySoft },
  ingBtnText: { fontSize: 14, fontWeight: '800', color: colors.primaryDark },
  bar: { height: 6, width: '100%', maxWidth: 720, backgroundColor: colors.line },
  barFill: { height: 6, backgroundColor: colors.primary },
  scroll: { width: '100%', maxWidth: 720, flex: 1 },
  body: { padding: 24, paddingTop: 32 },
  step: { fontSize: 30, lineHeight: 42, fontWeight: '600', color: colors.ink },
  ingredient: { fontSize: 22, lineHeight: 34, color: colors.ink },
  warn: { fontSize: 13, color: colors.muted, textAlign: 'center', paddingHorizontal: 16 },
  nav: { flexDirection: 'row', gap: 12, padding: 16, paddingBottom: 28, width: '100%', maxWidth: 720 },
});
