import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { getRecipe, insertRecipe, RecipeInput, updateRecipe } from '../../lib/recipes';
import { parseCaption } from '../../lib/parseCaption';
import { categorize, CATEGORIES, CATEGORY_EMOJI, cleanInstagramUrl } from '../../lib/categorize';
import { persistImage } from '../../lib/images';
import { cleanInstagramText } from '../../lib/shared';
import { fetchInstagramPost, instagramFetchEnabled } from '../../lib/instagram';
import { notify } from '../../lib/dialog';
import { Button, Card, Chip, Page } from '../../components/ui';
import { colors, radius } from '../../theme';

const emptyForm = (): RecipeInput => ({
  title: '', sourceUrl: '', imageUri: '', category: '', servings: null, minutes: null,
  ingredients: '', steps: '', tags: '', notes: '',
});

const goHome = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function RecipeForm() {
  const { id, url, text } = useLocalSearchParams<{ id?: string; url?: string; text?: string }>();
  const editId = id ? Number(id) : null;

  const [form, setForm] = useState<RecipeInput>(() => {
    const existing = editId ? getRecipe(editId) : null;
    if (existing) return { ...existing };
    return { ...emptyForm(), sourceUrl: url ? cleanInstagramUrl(url) || url : '' };
  });
  const [servingsText, setServingsText] = useState(() => (form.servings ? String(form.servings) : ''));
  const [minutesText, setMinutesText] = useState(() => (form.minutes ? String(form.minutes) : ''));
  const [caption, setCaption] = useState('');
  const [suggested, setSuggested] = useState(false);
  const [load, setLoad] = useState<{ state: 'idle' | 'loading' | 'ok' | 'error'; message?: string }>({ state: 'idle' });

  const set = <K extends keyof RecipeInput>(key: K, value: RecipeInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const applyCaption = (raw: string) => {
    const p = parseCaption(raw);
    const ingredients = p.ingredients ?? '';
    const steps = p.steps ?? '';
    const s = categorize({ title: p.title ?? '', ingredients, steps, text: raw });
    setForm((f) => {
      const tags = Array.from(new Set([...(p.tags ? p.tags.split(', ') : []), ...(s.diet ? [s.diet] : [])]));
      return {
        ...f,
        title: p.title || f.title,
        ingredients: ingredients || f.ingredients,
        steps: steps || f.steps,
        category: s.category || f.category,
        tags: tags.length ? tags.join(', ') : f.tags,
      };
    });
    setSuggested(true);
  };

  // Beschreibung und Bild des Posts über die Supabase-Funktion holen.
  const loadPost = async (link: string) => {
    setLoad({ state: 'loading' });
    try {
      const post = await fetchInstagramPost(link);
      const t = cleanInstagramText(post.caption || post.title);
      setCaption(t);
      applyCaption(t);
      if (post.imageDataUrl) {
        try {
          const img = await persistImage(post.imageDataUrl);
          setForm((f) => (f.imageUri ? f : { ...f, imageUri: img }));
        } catch {
          // Bild ist optional
        }
      }
      setLoad({ state: 'ok' });
    } catch (e) {
      setLoad({ state: 'error', message: e instanceof Error ? e.message : 'Unbekannter Fehler.' });
    }
  };

  // Caption, die per Weiterleitung mitkommt (…?text=…), direkt auswerten. Sonst den Post laden.
  useEffect(() => {
    if (!editId && text) {
      const t = cleanInstagramText(text);
      setCaption(t);
      applyCaption(t);
    } else if (!editId && form.sourceUrl && instagramFetchEnabled) {
      loadPost(form.sourceUrl);
    }
    // nur beim Öffnen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onCaptionChange = (v: string) => {
    const pasted = v.length - caption.length > 30; // großer Sprung = eingefügt
    setCaption(v);
    if (pasted) applyCaption(v);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (result.canceled) return;
    try {
      set('imageUri', await persistImage(result.assets[0].uri));
    } catch {
      notify('Bild konnte nicht gespeichert werden');
    }
  };

  const save = () => {
    if (!form.title.trim()) {
      notify('Titel fehlt', 'Bitte gib dem Rezept einen Titel.');
      return;
    }
    const toNumber = (s: string) => {
      const n = parseInt(s, 10);
      return Number.isFinite(n) ? n : null;
    };
    const data: RecipeInput = { ...form, title: form.title.trim(), servings: toNumber(servingsText), minutes: toNumber(minutesText) };
    try {
      if (editId) updateRecipe(editId, data);
      else insertRecipe(data);
    } catch {
      notify('Speichern fehlgeschlagen', 'Der Speicher ist vermutlich voll. Entferne Bilder oder alte Rezepte.');
      return;
    }
    goHome();
  };

  return (
    <Page>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.h1}>{editId ? 'Rezept bearbeiten' : 'Neues Rezept'}</Text>

        {!editId && (
          <Card style={styles.card}>
            <Text style={styles.label}>Instagram-Link</Text>
            <TextInput
              style={styles.input} value={form.sourceUrl} onChangeText={(v) => set('sourceUrl', v)}
              placeholder="https://www.instagram.com/…" placeholderTextColor={colors.muted}
              autoCapitalize="none" autoCorrect={false} keyboardType="url"
            />
            {instagramFetchEnabled && (
              <View style={{ marginTop: 10 }}>
                <Button
                  title={load.state === 'loading' ? 'Lade …' : 'Post laden'}
                  variant="secondary"
                  onPress={() => loadPost(form.sourceUrl)}
                  disabled={!form.sourceUrl.trim() || load.state === 'loading'}
                />
              </View>
            )}
            {load.state === 'loading' && <Text style={styles.hint}>Hole den Post von Instagram …</Text>}
            {load.state === 'error' && (
              <Text style={styles.err}>
                Der Post konnte nicht geladen werden: {load.message} Füge den Text unten von Hand ein.
              </Text>
            )}
            <Text style={[styles.label, { marginTop: 14 }]}>Text des Posts</Text>
            <Text style={styles.hint}>
              In Instagram die Beschreibung lange drücken → Kopieren, hier einfügen. Titel, Zutaten, Zubereitung,
              Kategorie und Tags werden dann automatisch eingetragen.
            </Text>
            <TextInput
              style={[styles.input, styles.multi]} multiline value={caption} onChangeText={onCaptionChange}
              placeholder="Beschreibung hier einfügen" placeholderTextColor={colors.muted}
            />
            <View style={{ marginTop: 10 }}>
              <Button title="Text auswerten" variant="secondary" onPress={() => applyCaption(caption)} disabled={!caption.trim()} />
            </View>
            {suggested && <Text style={styles.ok}>Vorschlag eingetragen. Unten prüfen und anpassen.</Text>}
          </Card>
        )}

        <Card style={styles.card}>
          <Text style={styles.label}>Titel *</Text>
          <TextInput style={styles.input} value={form.title} onChangeText={(v) => set('title', v)} />

          <Text style={[styles.label, { marginTop: 14 }]}>Kategorie</Text>
          <View style={styles.chipRow}>
            {CATEGORIES.map((c) => (
              <Chip
                key={c} label={`${CATEGORY_EMOJI[c]} ${c}`} active={form.category === c}
                onPress={() => set('category', form.category === c ? '' : c)}
              />
            ))}
          </View>

          <View style={styles.row}>
            <View style={styles.half}>
              <Text style={styles.label}>Portionen</Text>
              <TextInput style={styles.input} value={servingsText} onChangeText={setServingsText} keyboardType="number-pad" />
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>Minuten</Text>
              <TextInput style={styles.input} value={minutesText} onChangeText={setMinutesText} keyboardType="number-pad" />
            </View>
          </View>
        </Card>

        <Card style={styles.card}>
          <Text style={styles.label}>Zutaten (eine pro Zeile)</Text>
          <TextInput style={[styles.input, styles.multi]} multiline value={form.ingredients} onChangeText={(v) => set('ingredients', v)} />
          <Text style={[styles.label, { marginTop: 14 }]}>Zubereitung (ein Schritt pro Zeile)</Text>
          <TextInput style={[styles.input, styles.multi]} multiline value={form.steps} onChangeText={(v) => set('steps', v)} />
          <Text style={[styles.label, { marginTop: 14 }]}>Tags (mit Komma getrennt)</Text>
          <TextInput style={styles.input} value={form.tags} onChangeText={(v) => set('tags', v)} autoCapitalize="none" />
          <Text style={[styles.label, { marginTop: 14 }]}>Notizen</Text>
          <TextInput style={[styles.input, styles.multi]} multiline value={form.notes} onChangeText={(v) => set('notes', v)} />
        </Card>

        <Card style={styles.card}>
          <Text style={styles.label}>Bild</Text>
          {form.imageUri ? <Image source={{ uri: form.imageUri }} style={styles.preview} /> : null}
          <Button title={form.imageUri ? 'Bild ändern' : 'Bild auswählen'} variant="secondary" onPress={pickImage} />
        </Card>

        <View style={{ marginTop: 8 }}>
          <Button title="Speichern" onPress={save} />
        </View>
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 64 },
  h1: { fontSize: 28, fontWeight: '800', color: colors.ink, marginBottom: 16, letterSpacing: -0.3 },
  card: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '700', color: colors.ink, marginBottom: 6 },
  hint: { fontSize: 13, color: colors.muted, marginBottom: 8, lineHeight: 18 },
  err: { fontSize: 13, color: colors.danger, marginTop: 10, lineHeight: 18 },
  ok: { fontSize: 13, color: colors.primary, marginTop: 10, fontWeight: '600' },
  input: {
    borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 16, color: colors.ink, backgroundColor: '#fff',
  },
  multi: { minHeight: 100, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', gap: 12, marginTop: 14 },
  half: { flex: 1 },
  preview: { width: '100%', height: 180, borderRadius: radius.md, marginBottom: 10 },
});
