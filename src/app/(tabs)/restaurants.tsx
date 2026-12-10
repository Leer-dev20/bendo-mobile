import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RestaurantCard } from '@/components/restaurant-card';
import { useRestaurants } from '@/lib/use-restaurants';
import { colors, fonts } from '@/constants/brand';

export default function RestaurantsScreen() {
  const insets = useSafeAreaInsets();
  const { restaurants, loading, error, reload } = useRestaurants();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Tous');
  const [refreshing, setRefreshing] = useState(false);

  const categories = useMemo(() => ['Tous', ...Array.from(new Set(restaurants.map((r) => r.category)))], [restaurants]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return restaurants.filter((r) => {
      if (category !== 'Tous' && r.category !== category) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        (r.district ?? '').toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q)) ||
        r.menu_items.some((m) => m.name.toLowerCase().includes(q))
      );
    });
  }, [restaurants, query, category]);

  const onRefresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}> 
      <View style={{ paddingHorizontal: 20 }}>
        <Text style={styles.title}>Restos près de toi</Text>
        <Text style={styles.sub}>Les saveurs d'Afrique, livrées à Casablanca.</Text>
        <TextInput
          style={styles.search}
          value={query}
          onChangeText={setQuery}
          placeholder="Un resto, un plat (yassa, tajine)"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Rechercher"
        />
        <FlatList
          data={categories}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(c) => c}
          style={{ marginTop: 12, flexGrow: 0 }}
          contentContainerStyle={{ gap: 8 }}
          renderItem={({ item }) => (
            <Pressable onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.chipActive]}>
              <Text style={[styles.chipText, category === item && styles.chipTextActive]}>{item}</Text>
            </Pressable>
          )}
        />
      </View>

      {loading ? (
        <ActivityIndicator color={colors.orange} style={{ marginTop: 32 }} />
      ) : error ? (
        <Pressable onPress={reload} style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.retry}>Réessayer</Text>
        </Pressable>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(r) => String(r.id)}
          contentContainerStyle={{ padding: 20, paddingBottom: 32, gap: 14 }}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListHeaderComponent={<Text style={styles.count}>{filtered.length} resto{filtered.length > 1 ? 's' : ''}</Text>}
          ListEmptyComponent={<Text style={styles.empty}>Aucun resto ne correspond.</Text>}
          renderItem={({ item }) => <RestaurantCard restaurant={item} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  title: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.brown },
  sub: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginTop: 4, marginBottom: 14 },
  search: { height: 48, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, paddingHorizontal: 18, fontFamily: fonts.medium, fontSize: 13, color: colors.brown },
  chip: { height: 44, paddingHorizontal: 18, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, justifyContent: 'center' },
  chipActive: { backgroundColor: colors.brown, borderColor: colors.brown },
  chipText: { fontFamily: fonts.bold, fontSize: 12, color: colors.brown },
  chipTextActive: { color: colors.cream },
  count: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginBottom: 4 },
  empty: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 24 },
  errorBox: { margin: 20, padding: 16, borderRadius: 16, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, gap: 6 },
  errorText: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
  retry: { fontFamily: fonts.bold, fontSize: 12, color: colors.orange },
});
