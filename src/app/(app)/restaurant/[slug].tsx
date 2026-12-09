import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api';
import type { Restaurant } from '@/lib/types';
import { colors, fonts } from '@/constants/brand';

export default function RestaurantScreen() {
  const insets = useSafeAreaInsets();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ restaurant: Restaurant }>(`/restaurants/${slug}`)
      .then((res) => setRestaurant(res.restaurant))
      .catch((e) => setError(e instanceof Error ? e.message : 'Chargement impossible.'));
  }, [slug]);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {restaurant?.image ? (
          <Image source={{ uri: restaurant.image }} style={styles.cover} />
        ) : (
          <View style={[styles.cover, { backgroundColor: '#E9D3AE' }]} />
        )}

        {!restaurant && !error && <ActivityIndicator color={colors.orange} style={{ marginTop: 40 }} />}
        {error && <Text style={styles.error}>{error}</Text>}

        {restaurant && (
          <>
            <View style={styles.info}>
              <Text style={styles.name}>{restaurant.name}</Text>
              <Text style={styles.sub}>
                {restaurant.category}
                {restaurant.district ? ` · ${restaurant.district}` : ''}
              </Text>
              <View style={styles.metaRow}>
                <Text style={styles.meta}>{restaurant.rating.toFixed(1)} ★</Text>
                <Text style={styles.meta}>{restaurant.delivery_time}</Text>
                <Text style={styles.meta}>Livraison {restaurant.delivery_fee} MAD</Text>
              </View>
            </View>

            <Text style={styles.menuTitle}>Menu</Text>
            <View style={{ paddingHorizontal: 16, gap: 10 }}>
              {restaurant.menu_items.map((item) => (
                <View key={item.id} style={styles.item}>
                  {item.image ? (
                    <Image source={{ uri: item.image }} style={styles.itemImage} />
                  ) : (
                    <View style={[styles.itemImage, { backgroundColor: '#E9D3AE' }]} />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    {item.description ? (
                      <Text style={styles.itemDesc} numberOfLines={2}>{item.description}</Text>
                    ) : null}
                    <Text style={styles.itemPrice}>{item.price} MAD</Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <Pressable
        onPress={() => router.back()}
        style={[styles.back, { top: insets.top + 8 }]}
        accessibilityLabel="Retour"
        accessibilityRole="button"
      >
        <Ionicons name="chevron-back" size={24} color={colors.brown} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  cover: { width: '100%', height: 220 },
  back: { position: 'absolute', left: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger, margin: 20 },
  info: { marginTop: -36, marginHorizontal: 16, backgroundColor: colors.white, borderRadius: 24, borderWidth: 1, borderColor: colors.border, padding: 16 },
  name: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.brown },
  sub: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 2 },
  metaRow: { flexDirection: 'row', gap: 16, marginTop: 10 },
  meta: { fontFamily: fonts.semibold, fontSize: 12, color: colors.brown },
  menuTitle: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.brown, margin: 16, marginTop: 20 },
  item: { flexDirection: 'row', gap: 12, backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 10 },
  itemImage: { width: 80, height: 80, borderRadius: 14 },
  itemName: { fontFamily: fonts.bold, fontSize: 14, color: colors.brown },
  itemDesc: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 2 },
  itemPrice: { fontFamily: fonts.extrabold, fontSize: 14, color: colors.brown, marginTop: 6 },
});
