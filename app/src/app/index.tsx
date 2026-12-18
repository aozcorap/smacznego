import { useCallback, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { listRecipes, Recipe } from '../lib/recipes';

export default function RecipeList() {
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<Recipe[]>([]);

  useFocusEffect(
    useCallback(() => {
      setItems(listRecipes(search));
    }, [search]),
  );

  return (
    <View style={styles.screen}>
      <TextInput
        style={styles.search}
        placeholder="Suchen (Titel, Zutat, #Tag)"
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
      />

      <FlatList
        data={items}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={items.length === 0 ? styles.emptyWrap : undefined}
        ListEmptyComponent={
          <Text style={styles.empty}>Noch keine Rezepte. Tippe auf „+“, um eins anzulegen.</Text>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: String(item.id) } })}
          >
            {item.imageUri ? (
              <Image source={{ uri: item.imageUri }} style={styles.thumb} />
            ) : (
              <View style={[styles.thumb, styles.thumbEmpty]} />
            )}
            <View style={styles.rowText}>
              <Text style={styles.rowTitle} numberOfLines={2}>{item.title}</Text>
              {item.tags ? <Text style={styles.rowMeta} numberOfLines={1}>{item.tags}</Text> : null}
            </View>
          </Pressable>
        )}
      />

      <Pressable style={styles.fab} onPress={() => router.push('/recipe/form')}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  search: {
    margin: 12, padding: 10, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, fontSize: 16,
  },
  emptyWrap: { flexGrow: 1, justifyContent: 'center' },
  empty: { textAlign: 'center', color: '#666', padding: 24 },
  row: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderColor: '#eee' },
  thumb: { width: 56, height: 56, borderRadius: 8, marginRight: 12 },
  thumbEmpty: { backgroundColor: '#e8f5e9' },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 16, fontWeight: '600' },
  rowMeta: { fontSize: 13, color: '#666', marginTop: 2 },
  fab: {
    position: 'absolute', right: 20, bottom: 30, width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#2e7d32', alignItems: 'center', justifyContent: 'center', elevation: 4,
  },
  fabText: { color: '#fff', fontSize: 32, lineHeight: 34 },
});
