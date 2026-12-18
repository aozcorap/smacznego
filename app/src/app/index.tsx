import { useCallback, useEffect, useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { listRecipes, Recipe } from '../lib/recipes';
import { CATEGORY_EMOJI, cleanInstagramUrl } from '../lib/categorize';
import { readSharedTextFromHash } from '../lib/shared';
import { Button, Chip, Page } from '../components/ui';
import { colors, radius, shadow } from '../theme';

export default function Home() {
  // Weiterleitung: …/smacznego/?url=<Instagram-Link>[&text=<Caption>] öffnet direkt das Formular.
  const { url, text } = useLocalSearchParams<{ url?: string; text?: string }>();
  // Der Kurzbefehl hängt den Post-Text als Base64 hinter `#t=` an.
  useEffect(() => {
    const shared = typeof window !== 'undefined' ? readSharedTextFromHash(window.location.hash) : '';
    const t = shared || text || '';
    if (url || t) router.replace({ pathname: '/recipe/form', params: { url: url ?? '', text: t } });
  }, [url, text]);

  const [items, setItems] = useState<Recipe[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [link, setLink] = useState('');

  useFocusEffect(
    useCallback(() => {
      setItems(listRecipes(search));
    }, [search]),
  );

  const categories = Array.from(new Set(items.map((r) => r.category).filter(Boolean)));
  const visible = category ? items.filter((r) => r.category === category) : items;

  const addFromLink = (raw: string) => {
    router.push({ pathname: '/recipe/form', params: { url: cleanInstagramUrl(raw) || raw.trim(), text: '' } });
    setLink('');
  };

  const pasteAndAdd = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip.trim()) return addFromLink(clip);
    } catch {
      // Zugriff verweigert: Nutzer fügt manuell ein
    }
  };

  return (
    <Page>
      <FlatList
        data={visible}
        key="grid"
        numColumns={2}
        keyExtractor={(r) => String(r.id)}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <Text style={styles.brand}>Smacznego</Text>
            <Text style={styles.sub}>Deine Rezepte aus Instagram</Text>

            <View style={styles.addBox}>
              <Text style={styles.addTitle}>Neues Rezept</Text>
              <TextInput
                style={styles.input}
                placeholder="Instagram-Link einfügen"
                placeholderTextColor={colors.muted}
                value={link}
                onChangeText={setLink}
                onSubmitEditing={() => link.trim() && addFromLink(link)}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
              />
              <View style={styles.addButtons}>
                <View style={{ flex: 1 }}>
                  <Button title="Hinzufügen" onPress={() => addFromLink(link)} disabled={!link.trim()} />
                </View>
                <View style={{ flex: 1 }}>
                  <Button title="Einfügen" variant="secondary" onPress={pasteAndAdd} />
                </View>
              </View>
            </View>

            {items.length > 0 && (
              <>
                <TextInput
                  style={[styles.input, styles.search]}
                  placeholder="Suchen: Titel, Zutat, Tag"
                  placeholderTextColor={colors.muted}
                  value={search}
                  onChangeText={setSearch}
                  autoCapitalize="none"
                />
                {categories.length > 0 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={{ gap: 8 }}>
                    <Chip label="Alle" active={!category} onPress={() => setCategory('')} />
                    {categories.map((c) => (
                      <Chip key={c} label={`${CATEGORY_EMOJI[c] ?? ''} ${c}`.trim()} active={category === c} onPress={() => setCategory(c)} />
                    ))}
                  </ScrollView>
                )}
              </>
            )}
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            {items.length === 0
              ? 'Noch keine Rezepte. Füge oben einen Instagram-Link ein.'
              : 'Nichts gefunden.'}
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: String(item.id) } })}
          >
            {item.imageUri ? (
              <Image source={{ uri: item.imageUri }} style={styles.cardImage} />
            ) : (
              <View style={[styles.cardImage, styles.cardPlaceholder]}>
                <Text style={styles.cardEmoji}>{CATEGORY_EMOJI[item.category] ?? '🍽️'}</Text>
              </View>
            )}
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.cardMeta} numberOfLines={1}>
                {[item.category, item.minutes ? `${item.minutes} Min.` : ''].filter(Boolean).join(' · ') || ' '}
              </Text>
            </View>
          </Pressable>
        )}
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 48 },
  brand: { fontSize: 34, fontWeight: '800', color: colors.primary, letterSpacing: -0.5 },
  sub: { fontSize: 15, color: colors.muted, marginTop: 2, marginBottom: 20 },
  addBox: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, ...shadow },
  addTitle: { fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: 10 },
  input: {
    borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 16, color: colors.ink, backgroundColor: '#fff',
  },
  addButtons: { flexDirection: 'row', gap: 10, marginTop: 12 },
  search: { marginTop: 22 },
  chips: { marginTop: 14, marginBottom: 6, flexGrow: 0 },
  empty: { textAlign: 'center', color: colors.muted, paddingVertical: 36, fontSize: 15 },
  card: {
    flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, marginTop: 12, overflow: 'hidden', ...shadow,
  },
  cardImage: { width: '100%', height: 110 },
  cardPlaceholder: { backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  cardEmoji: { fontSize: 40 },
  cardBody: { padding: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.ink, minHeight: 38 },
  cardMeta: { fontSize: 12, color: colors.muted, marginTop: 4 },
});
