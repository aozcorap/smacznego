import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { getRecipe, insertRecipe, updateRecipe } from '../../lib/recipes';
import type { RecipeInput } from '../../lib/types';
import { parseCaption } from '../../lib/parseCaption';
import { categorize, CATEGORY_EMOJI, cleanInstagramUrl, extractTimes, styleOf } from '../../lib/categorize';
import { addCategory, allCategories } from '../../lib/categories';
import { persistImage } from '../../lib/images';
import { cleanInstagramText } from '../../lib/shared';
import { fetchInstagramPost, instagramFetchEnabled } from '../../lib/instagram';
import { notify } from '../../lib/dialog';
import { goBack } from '../../lib/nav';
import { Button, Card, Chip, IconButton, Page, SectionTitle } from '../../components/ui';
import { T } from '../../components/T';
import { colors, inputBase, radius } from '../../theme';

const emptyForm = (): RecipeInput => ({
  title: '', sourceUrl: '', imageUri: '', category: '', favorite: false, servings: null, minutes: null,
  ingredients: '', steps: '', tags: '', notes: '',
});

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
  const [focused, setFocused] = useState<'ingredients' | 'steps' | null>(null);
  const [pending, setPending] = useState<{ text: string; imageDataUrl?: string } | null>(null);
  const [categoryList, setCategoryList] = useState<string[]>(() => allCategories());
  const [newCat, setNewCat] = useState<string | null>(null);
  const [load, setLoad] = useState<{ state: 'idle' | 'loading' | 'ok' | 'error'; message?: string }>({ state: 'idle' });

  const set = <K extends keyof RecipeInput>(key: K, value: RecipeInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const saveCategory = () => {
    const name = addCategory(newCat ?? '');
    if (!name) return;
    setCategoryList(allCategories());
    set('category', name);
    setNewCat(null);
  };

  const applyCaption = (raw: string) => {
    const p = parseCaption(raw);
    const ingredients = p.ingredients ?? '';
    const steps = p.steps ?? '';
    const s = categorize({ title: p.title ?? '', ingredients, steps, text: raw });
    const times = extractTimes(raw);
    setForm((f) => {
      return {
        ...f,
        title: p.title || f.title,
        ingredients: ingredients || f.ingredients,
        steps: steps || f.steps,
        category: f.category, // Kategorie wählst du selbst
        tags: s.diet || f.tags,
      };
    });
    if (times.minutes) setMinutesText((m) => m || String(times.minutes));
    if (times.servings) setServingsText((v) => v || String(times.servings));
    setSuggested(true);
  };

  // Text und Bild des Posts ins Formular übernehmen.
  const applyPost = async (t: string, imageDataUrl?: string) => {
    setCaption(t);
    applyCaption(t);
    if (imageDataUrl) {
      try {
        const img = await persistImage(imageDataUrl);
        setForm((f) => (f.imageUri ? f : { ...f, imageUri: img }));
      } catch {
        // Bild ist optional
      }
    }
  };

  // Beschreibung und Bild des Posts über die Supabase-Funktion holen.
  // Steht darin weder eine Zutatenliste noch eine Zubereitung, erst nachfragen.
  const loadPost = async (link: string) => {
    setLoad({ state: 'loading' });
    setPending(null);
    try {
      const post = await fetchInstagramPost(link);
      const t = cleanInstagramText(post.caption || post.title);
      const parsed = parseCaption(t);
      if (!parsed.ingredients && !parsed.steps) {
        setPending({ text: t, imageDataUrl: post.imageDataUrl });
        setLoad({ state: 'idle' });
        return;
      }
      await applyPost(t, post.imageDataUrl);
      setLoad({ state: 'ok' });
    } catch (e) {
      setLoad({ state: 'error', message: e instanceof Error ? e.message : 'Unbekannter Fehler.' });
    }
  };

  const confirmPending = async () => {
    if (!pending) return;
    const p = pending;
    setPending(null);
    await applyPost(p.text, p.imageDataUrl);
    setLoad({ state: 'ok' });
  };

  // Text, der per Weiterleitung mitkommt (…?text=…), direkt auswerten. Sonst den Post laden.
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
    goBack();
  };

  return (
    <Page>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
        <View style={styles.topBar}>
          <IconButton icon="back" label="Zurück" onPress={goBack} />
          <T display style={styles.h1}>{editId ? 'Rezept bearbeiten' : 'Neues Rezept'}</T>
        </View>

        {pending && (
          <Card style={[styles.card, styles.warnCard]}>
            <SectionTitle>Kein Rezept im Beitrag?</SectionTitle>
            <T style={styles.warnText}>
              In der Beschreibung dieses Beitrags steht keine Zutatenliste und keine Zubereitung. Möglicherweise steht das Rezept nur im Video oder in den Kommentaren.
            </T>
            <T style={[styles.warnText, { fontWeight: '800' }]}>Soll der Beitrag trotzdem geladen werden?</T>
            <View style={styles.row}>
              <View style={styles.half}><Button title="Nein" variant="secondary" onPress={goBack} /></View>
              <View style={styles.half}><Button title="Ja, laden" onPress={confirmPending} /></View>
            </View>
          </Card>
        )}

        {!editId && (
          <Card style={styles.card}>
            <SectionTitle>Aus Instagram</SectionTitle>
            <T style={styles.label}>Link zum Beitrag</T>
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
            {load.state === 'loading' && <T style={styles.hint}>Hole den Post von Instagram …</T>}
            {load.state === 'error' && (
              <T style={styles.err}>
                Der Post konnte nicht geladen werden: {load.message} Füge den Text unten von Hand ein.
              </T>
            )}
            <T style={[styles.label, { marginTop: 16 }]}>Text des Posts</T>
            <T style={styles.hint}>
              Wird automatisch geladen. Klappt das nicht, kopiere die Beschreibung in Instagram und füge sie hier ein.
            </T>
            <TextInput
              style={[styles.input, styles.multi]} multiline value={caption} onChangeText={onCaptionChange}
              placeholder="Beschreibung hier einfügen" placeholderTextColor={colors.muted}
            />
            <View style={{ marginTop: 10 }}>
              <Button title="Text auswerten" variant="secondary" onPress={() => applyCaption(caption)} disabled={!caption.trim()} />
            </View>
            {suggested && <T style={styles.ok}>Text ausgewertet. Unten prüfen und die Kategorie wählen.</T>}
          </Card>
        )}

        <Card style={styles.card}>
          <SectionTitle>Rezept</SectionTitle>
          <T style={styles.label}>Titel *</T>
          <TextInput style={styles.input} value={form.title} onChangeText={(v) => set('title', v)} />

          <T style={[styles.label, { marginTop: 16 }]}>Kategorie</T>
          <View style={styles.chipRow}>
            {allCategories([form.category, ...categoryList]).map((c) => (
              <Chip
                key={c} label={`${CATEGORY_EMOJI[c] ?? '🍽️'} ${c}`} dot={styleOf(c).strong} active={form.category === c}
                onPress={() => set('category', form.category === c ? '' : c)}
              />
            ))}
            {newCat === null ? <Chip label="+ Neue Kategorie" onPress={() => setNewCat('')} /> : null}
          </View>
          {newCat !== null && (
            <View style={styles.row}>
              <TextInput
                style={[styles.input, { flex: 1 }]} value={newCat} onChangeText={setNewCat} autoFocus maxLength={30}
                placeholder="Name der Kategorie" placeholderTextColor={colors.muted}
                onSubmitEditing={() => newCat.trim() && saveCategory()}
              />
              <Button title="Anlegen" onPress={saveCategory} disabled={!newCat.trim()} />
            </View>
          )}

          <T style={[styles.label, { marginTop: 16 }]}>Ernährung</T>
          <View style={styles.chipRow}>
            {['vegan', 'vegetarisch', 'Fleisch', 'Fisch'].map((d) => (
              <Chip key={d} label={d} active={form.tags === d} onPress={() => set('tags', form.tags === d ? '' : d)} />
            ))}
          </View>

          <View style={styles.row}>
            <View style={styles.half}>
              <T style={styles.label}>Portionen</T>
              <TextInput style={styles.input} value={servingsText} onChangeText={setServingsText} keyboardType="number-pad" />
            </View>
            <View style={styles.half}>
              <T style={styles.label}>Minuten</T>
              <TextInput style={styles.input} value={minutesText} onChangeText={setMinutesText} keyboardType="number-pad" />
            </View>
          </View>
        </Card>

        <Card style={styles.card}>
          <SectionTitle>Zutaten und Schritte</SectionTitle>
          <T style={styles.label}>Zutaten (eine pro Zeile)</T>
          <TextInput
            style={[styles.input, styles.multi, focused === 'ingredients' && styles.multiBig]} multiline value={form.ingredients}
            onChangeText={(v) => set('ingredients', v)} onFocus={() => setFocused('ingredients')} onBlur={() => setFocused(null)}
          />
          <T style={[styles.label, { marginTop: 16 }]}>Zubereitung (ein Schritt pro Zeile)</T>
          <TextInput
            style={[styles.input, styles.multi, focused === 'steps' && styles.multiBig]} multiline value={form.steps}
            onChangeText={(v) => set('steps', v)} onFocus={() => setFocused('steps')} onBlur={() => setFocused(null)}
          />
        </Card>

        <Card style={styles.card}>
          <SectionTitle>Bild</SectionTitle>
          {form.imageUri ? <Image source={{ uri: form.imageUri }} style={styles.preview} resizeMode="cover" /> : null}
          <Button title={form.imageUri ? 'Bild ändern' : 'Bild auswählen'} variant="secondary" onPress={pickImage} />
        </Card>

        <View style={styles.saveWrap}>
          <Button title="Speichern" onPress={save} />
        </View>
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 72 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
  h1: { fontSize: 26, fontWeight: '800', letterSpacing: -0.4 },
  card: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '700', marginBottom: 6 },
  hint: { fontSize: 13, color: colors.muted, marginBottom: 8, lineHeight: 18 },
  ok: { fontSize: 14, color: colors.basil, marginTop: 10, fontWeight: '700' },
  err: { fontSize: 13, color: colors.danger, marginTop: 10, lineHeight: 18 },
  warnCard: { backgroundColor: '#FFF4D6', borderWidth: 1, borderColor: '#F5D48A' },
  warnText: { fontSize: 15, lineHeight: 22, color: colors.ink, marginBottom: 10 },
  input: {
    ...inputBase, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md,
    paddingHorizontal: 14, paddingVertical: 12, backgroundColor: colors.bg,
  },
  multi: { minHeight: 140, textAlignVertical: 'top' },
  multiBig: { minHeight: 420 }, // beim Tippen groß, damit man den ganzen Text sieht
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', gap: 12, marginTop: 16 },
  half: { flex: 1 },
  preview: { width: '100%', height: 200, borderRadius: radius.md, marginBottom: 12 },
  saveWrap: { marginTop: 4 },
});
