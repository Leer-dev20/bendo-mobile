import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import type { Restaurant } from '@/lib/types';
import { colors, fonts } from '@/constants/brand';

export function RestaurantCard({ restaurant, width }: { restaurant: Restaurant; width?: number }) {
  const open = () => {
    router.push({
      pathname: '/restaurant/[slug]',
      params: { slug: restaurant.slug },
    });
  };

  return (
    <Pressable
      onPress={open}
      style={[styles.card, width ? { width } : null]}
      accessibilityRole="button"
      accessibilityLabel={`Ouvrir ${restaurant.name}`}
    >
      {restaurant.image ? (
        <Image source={{ uri: restaurant.image }} style={styles.image} />
      ) : (
        <View style={[styles.image, { backgroundColor: '#E9D3AE' }]} />
      )}
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={styles.name} numberOfLines={1}>{restaurant.name}</Text>
          <Text style={styles.rating}>{restaurant.rating.toFixed(1)} ★</Text>
        </View>
        <Text style={styles.sub}>
          {restaurant.category}
          {restaurant.district ? ` · ${restaurant.district}` : ''}
        </Text>
        <Text style={styles.meta}>
          {restaurant.delivery_time} · Livraison {restaurant.delivery_fee} MAD
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  image: { width: '100%', height: 120 },
  body: { padding: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { flex: 1, fontFamily: fonts.bold, fontSize: 15, color: colors.brown },
  rating: { fontFamily: fonts.bold, fontSize: 13, color: colors.brown },
  sub: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 2 },
  meta: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 6 },
});