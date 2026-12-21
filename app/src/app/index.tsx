import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { listRecipes, syncAll, toggleFavorite } from '../lib/recipes';
import { clearUser, getUser } from '../lib/cloud';
import { reloadLatest } from '../lib/reload';
import type { Recipe } from '../lib/types';
import { cleanInstagramUrl, styleOf } from '../lib/categorize';
import { readSharedTextFromHash } from '../lib/shared';
import { DIETS, hasTag, matchesQuery, SORT_GROUPS, SortKey, sortRecipes } from '../lib/search';
import { RecipeCard } from '../components/RecipeCard';
import { Icon } from '../components/Icon';
import { T } from '../components/T';
import { Button, Chip } from '../components/ui';
import { colors, fonts, gradient, inputBase, radius, shadow, shadowSm } from '../theme';

const MAX_WIDTH = 1080;
const GAP = 14;

export default function Home() {
  // Weiterleitung: …/smacznego/?url=<Instagram-Link>[&text=<Caption>] öffnet direkt das Formular.
  const { url, text } = useLocalSearchParams<{ url?: string; text?: string }>();
  // Der Kurzbefehl hängt den Post-Text als Base64 hinter `#t=` an.
  useEffect(() => {
    const shared = typeof window !== 'undefined' ? readSharedTextFromHash(window.location.hash) : '';
    const t = shared || text || '';
    if (url || t) router.replace({ pathname: '/recipe/form', params: { url: url ?? '', text: t } });
  }, [url, text]);

  const { width } = useWindowDimensions();
  const cols = width >= 980 ? 4 : width >= 700 ? 3 : 2;
  const contentWidth = Math.min(width, MAX_WIDTH) - 40;
  const cardWidth = Math.floor((contentWidth - GAP * (cols - 1)) / cols);

  const [items, setItems] = useState<Recipe[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [diet, setDiet] = useState('');
  const [quick, setQuick] = useState(false);
  const [favs, setFavs] = useState(false);
  const [sort, setSort] = useState<SortKey>('new');
  const [link, setLink] = useState('');

  useFocusEffect(
    useCallback(() => {
      setItems(listRecipes());
      syncAll().then((ok) => ok && setItems(listRecipes()));
    }, []),
  );

  type F = { category: string; diet: string; quick: boolean; favs: boolean };
  const passes = (r: Recipe, f: F) =>
    matchesQuery(r, query) &&
    (!f.category || r.category === f.category) &&
    (!f.diet || hasTag(r, f.diet)) &&
    (!f.quick || (r.minutes != null && r.minutes <= 30)) &&
    (!f.favs || r.favorite);
  const cur: F = { category, diet, quick, favs };

  // Ein Filter wird nur angeboten, wenn er mit Suche und den anderen Filtern mindestens ein Rezept ergibt.
  const available = useMemo(() => {
    const has = (o: Partial<F>) => items.some((r) => passes(r, { ...cur, ...o }));
    return {
      categories: Array.from(new Set(items.map((r) => r.category).filter(Boolean))).filter(
        (c) => c === category || has({ category: c }),
      ),
      diets: DIETS.filter((d) => d === diet || has({ diet: d })),
      quick: quick || has({ quick: true }),
      favs: favs || has({ favs: true }),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, query, category, diet, quick, favs]);

  const filtered = useMemo(
    () => sortRecipes(items.filter((r) => passes(r, cur)), sort),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, query, category, diet, quick, favs, sort],
  );

  const filtersActive = Boolean(query || category || diet || quick || favs);
  const resetFilters = () => {
    setQuery(''); setCategory(''); setDiet(''); setQuick(false); setFavs(false);
  };

  const addFromLink = (raw: string) => {
    router.push({ pathname: '/recipe/form', params: { url: cleanInstagramUrl(raw) || raw.trim(), text: '' } });
    setLink('');
  };

  const pasteAndAdd = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip.trim()) addFromLink(clip);
    } catch {
      // Zugriff verweigert: Link von Hand einfügen
    }
  };

  const switchUser = () => {
    if (window.confirm('Mit einem anderen Namen weitermachen? Deine Rezepte bleiben unter deinem Namen gespeichert.')) {
      clearUser();
      window.location.reload();
    }
  };

  const onFavorite = (id: number) => {
    toggleFavorite(id);
    setItems(listRecipes());
  };

  const header = (
    <View>
      <View style={styles.hero}>
        <View style={styles.inner}>
          <View style={styles.brandRow}>
            <Icon name="heart" size={20} color="#fff" />
            <T display style={styles.brand}>Smacznego</T>
            <Pressable style={styles.userBtn} accessibilityLabel="Benutzer wechseln" onPress={switchUser}>
              <T style={styles.userText}>{getUser()} · wechseln</T>
            </Pressable>
            <Pressable style={styles.reloadBtn} accessibilityLabel="Neueste Version laden" onPress={reloadLatest}>
              <Icon name="refresh" size={20} color="#fff" />
            </Pressable>
          </View>
          <T display style={styles.headline}>Was kochen wir heute?</T>
          <T style={styles.heroSub}>
            {items.length === 0
              ? 'Deine Rezeptsammlung startet hier.'
              : `${items.length} ${items.length === 1 ? 'Rezept' : 'Rezepte'} in deiner Sammlung`}
          </T>
        </View>
      </View>

      <View style={[styles.inner, styles.searchWrap]}>
        <View style={styles.search}>
          <Icon name="search" size={22} color={colors.primary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Gericht oder Zutat suchen"
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Suche"
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} accessibilityLabel="Suche leeren" style={styles.clear}>
              <Icon name="close" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.addCard}>
          <T display style={styles.addTitle}>Rezept aus Instagram hinzufügen</T>
          <View style={styles.addRow}>
            <TextInput
              style={styles.linkInput}
              placeholder="Link hier einfügen"
              placeholderTextColor={colors.muted}
              value={link}
              onChangeText={setLink}
              onSubmitEditing={() => link.trim() && addFromLink(link)}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              accessibilityLabel="Instagram-Link"
            />
            <Button title="Hinzufügen" onPress={() => addFromLink(link)} disabled={!link.trim()} />
          </View>
          <Pressable onPress={pasteAndAdd} style={styles.pasteLink}>
            <Icon name="paste" size={16} color={colors.primary} />
            <T style={styles.pasteText}>Link aus der Zwischenablage nehmen</T>
          </Pressable>
        </View>

        {items.length > 0 && (
          <View style={styles.filters}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              <Chip label="Alle" active={!category && !favs} onPress={() => { setCategory(''); setFavs(false); }} />
              {available.favs && <Chip label="Favoriten" icon="heart" active={favs} onPress={() => setFavs(!favs)} />}
              {available.categories.map((c) => (
                <Chip key={c} label={c} dot={styleOf(c).strong} active={category === c} onPress={() => setCategory(category === c ? '' : c)} />
              ))}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {available.quick && <Chip label="Unter 30 Min." icon="clock" active={quick} onPress={() => setQuick(!quick)} />}
              {available.diets.map((d) => (
                <Chip key={d} label={d} active={diet === d} onPress={() => setDiet(diet === d ? '' : d)} />
              ))}
            </ScrollView>

            <View style={styles.countRow}>
              <T style={styles.count}>
                {filtered.length} {filtered.length === 1 ? 'Rezept' : 'Rezepte'}
              </T>
              <View style={styles.sortRow}>
                {SORT_GROUPS.map((g) => {
                  const rev = sort === g.reverse;
                  const active = sort === g.main || rev;
                  return (
                    <Pressable
                      key={g.id}
                      onPress={() => setSort(active ? (rev ? g.main : g.reverse) : g.main)}
                      accessibilityLabel={`Sortieren: ${g.label}`}
                    >
                      <T style={[styles.sortItem, active && styles.sortActive]}>
                        {active ? `${rev ? g.reverseLabel : g.label} ${rev ? '↑' : '↓'}` : g.label}
                      </T>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <FlatList
        data={filtered}
        key={`cols-${cols}`}
        numColumns={cols}
        keyExtractor={(r) => String(r.id)}
        ListHeaderComponent={header}
        columnWrapperStyle={cols > 1 ? styles.row : undefined}
        contentContainerStyle={{ paddingBottom: 64 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyBadge}>
              <Icon name={items.length === 0 ? 'heart' : 'search'} size={34} color="#fff" />
            </View>
            <T display style={styles.emptyTitle}>
              {items.length === 0 ? 'Noch keine Rezepte' : 'Nichts gefunden'}
            </T>
            <T style={styles.emptyText}>
              {items.length === 0
                ? 'Kopiere in Instagram den Link zu einem Rezept und füge ihn oben ein. Den Rest füllt Smacznego aus.'
                : 'Probiere ein anderes Wort oder nimm einen Filter weg.'}
            </T>
            {items.length > 0 && filtersActive ? (
              <View style={{ marginTop: 16 }}>
                <Button title="Filter zurücksetzen" variant="secondary" onPress={resetFilters} />
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            width={cardWidth}
            onOpen={() => router.push({ pathname: '/recipe/[id]', params: { id: String(item.id) } })}
            onFavorite={() => onFavorite(item.id)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  inner: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: 20 },
  hero: {
    backgroundImage: gradient,
    paddingTop: 26, paddingBottom: 64,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  } as object,
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  userBtn: { marginLeft: 'auto', paddingVertical: 4 },
  reloadBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  userText: { color: '#fff', fontSize: 13, fontWeight: '700', opacity: 0.9 },
  brand: { color: '#fff', fontSize: 18, fontWeight: '700', letterSpacing: 0.2 },
  headline: { color: '#fff', fontSize: 38, lineHeight: 42, fontWeight: '800', marginTop: 18, letterSpacing: -0.8 },
  heroSub: { color: 'rgba(255,255,255,0.92)', fontSize: 16, marginTop: 8, fontWeight: '500' },
  searchWrap: { marginTop: -30, gap: 14 },
  search: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#fff', borderRadius: radius.pill, paddingHorizontal: 20, height: 60, ...shadow,
  },
  searchInput: { flex: 1, ...inputBase, fontSize: 17, height: 60, outlineStyle: 'none' } as object,
  clear: { padding: 6 },
  addCard: { backgroundColor: '#fff', borderRadius: radius.lg, padding: 18, gap: 12, ...shadowSm },
  addTitle: { fontSize: 18, fontWeight: '700' },
  addRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'stretch' },
  linkInput: {
    flex: 1, ...inputBase, borderWidth: 1.5, borderColor: colors.line, borderRadius: radius.md,
    paddingHorizontal: 14, paddingVertical: 12, minWidth: 170, backgroundColor: colors.bg,
  },
  pasteLink: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start' },
  pasteText: { color: colors.primary, fontWeight: '700', fontSize: 14, fontFamily: fonts.body },
  filters: { gap: 10, marginTop: 6 },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  count: { fontSize: 15, fontWeight: '700', color: colors.ink },
  sortRow: { flexDirection: 'row', gap: 14 },
  sortItem: { fontSize: 14, color: colors.muted, fontWeight: '600' },
  sortActive: { color: colors.primary, fontWeight: '800' },
  row: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: 20, gap: GAP, marginTop: GAP },
  empty: { alignItems: 'center', paddingHorizontal: 32, paddingTop: 36 },
  emptyBadge: {
    width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center',
    backgroundImage: gradient,
  } as object,
  emptyTitle: { fontSize: 24, fontWeight: '800', marginTop: 16 },
  emptyText: { fontSize: 15, color: colors.muted, textAlign: 'center', marginTop: 8, lineHeight: 22, maxWidth: 360 },
});
