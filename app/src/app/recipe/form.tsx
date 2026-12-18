import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { getRecipe, insertRecipe, RecipeInput, updateRecipe } from '../../lib/recipes';
import { parseCaption } from '../../lib/parseCaption';
import { persistImage } from '../../lib/images';
import { notify } from '../../lib/dialog';

const emptyForm = (): RecipeInput => ({
  title: '',
  sourceUrl: '',
  imageUri: '',
  servings: null,
  minutes: null,
  ingredients: '',
  steps: '',
  tags: '',
  notes: '',
});

export default function RecipeForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editId = id ? Number(id) : null;

  const [form, setForm] = useState<RecipeInput>(() => {
    const existing = editId ? getRecipe(editId) : null;
    return existing ? { ...existing } : emptyForm();
  });
  const [servingsText, setServingsText] = useState(() => (form.servings ? String(form.servings) : ''));
  const [minutesText, setMinutesText] = useState(() => (form.minutes ? String(form.minutes) : ''));
  const [caption, setCaption] = useState('');

  const set = <K extends keyof RecipeInput>(key: K, value: RecipeInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const applyCaption = () => {
    const parsed = parseCaption(caption);
    setForm((f) => ({
      ...f,
      title: parsed.title || f.title,
      ingredients: parsed.ingredients || f.ingredients,
      steps: parsed.steps || f.steps,
      tags: parsed.tags || f.tags,
    }));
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
    const data: RecipeInput = {
      ...form,
      title: form.title.trim(),
      servings: toNumber(servingsText),
      minutes: toNumber(minutesText),
    };
    try {
      if (editId) {
        updateRecipe(editId, data);
      } else {
        insertRecipe(data);
      }
    } catch {
      notify('Speichern fehlgeschlagen', 'Der Speicher ist vermutlich voll. Entferne Bilder oder alte Rezepte.');
      return;
    }
    router.back();
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      {!editId && (
        <View style={styles.box}>
          <Text style={styles.label}>Instagram-Caption einfügen</Text>
          <TextInput
            style={[styles.input, styles.multi]}
            multiline
            placeholder="Caption aus Instagram hier einfügen"
            value={caption}
            onChangeText={setCaption}
          />
          <Pressable style={styles.secondaryButton} onPress={applyCaption} disabled={!caption.trim()}>
            <Text style={styles.secondaryText}>Aus Caption übernehmen</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.label}>Titel *</Text>
      <TextInput style={styles.input} value={form.title} onChangeText={(v) => set('title', v)} />

      <Text style={styles.label}>Bild</Text>
      {form.imageUri ? <Image source={{ uri: form.imageUri }} style={styles.preview} /> : null}
      <Pressable style={styles.secondaryButton} onPress={pickImage}>
        <Text style={styles.secondaryText}>{form.imageUri ? 'Bild ändern' : 'Bild auswählen'}</Text>
      </Pressable>

      <Text style={styles.label}>Link zum Original-Post</Text>
      <TextInput
        style={styles.input}
        value={form.sourceUrl}
        onChangeText={(v) => set('sourceUrl', v)}
        autoCapitalize="none"
        keyboardType="url"
      />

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

      <Text style={styles.label}>Zutaten (eine pro Zeile)</Text>
      <TextInput style={[styles.input, styles.multi]} multiline value={form.ingredients} onChangeText={(v) => set('ingredients', v)} />

      <Text style={styles.label}>Zubereitung (ein Schritt pro Zeile)</Text>
      <TextInput style={[styles.input, styles.multi]} multiline value={form.steps} onChangeText={(v) => set('steps', v)} />

      <Text style={styles.label}>Tags (komma-getrennt)</Text>
      <TextInput style={styles.input} value={form.tags} onChangeText={(v) => set('tags', v)} autoCapitalize="none" />

      <Text style={styles.label}>Notizen</Text>
      <TextInput style={[styles.input, styles.multi]} multiline value={form.notes} onChangeText={(v) => set('notes', v)} />

      <Pressable style={styles.saveButton} onPress={save}>
        <Text style={styles.saveText}>Speichern</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16, paddingBottom: 48 },
  box: { backgroundColor: '#f1f8f2', padding: 12, borderRadius: 10, marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 14, marginBottom: 6, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, fontSize: 16, backgroundColor: '#fff' },
  multi: { minHeight: 90, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  preview: { width: '100%', height: 180, borderRadius: 10, marginBottom: 8 },
  secondaryButton: { marginTop: 8, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#2e7d32', alignItems: 'center' },
  secondaryText: { color: '#2e7d32', fontWeight: '600' },
  saveButton: { marginTop: 24, padding: 14, borderRadius: 8, backgroundColor: '#2e7d32', alignItems: 'center' },
  saveText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
