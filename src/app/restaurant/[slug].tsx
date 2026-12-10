import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api';
import { useCart } from '@/context/cart';
import type { MenuItem, Restaurant } from '@/lib/types';
import { colors, fonts } from '@/constants/brand';

export default function RestaurantScreen() {
  const insets = useSafeAreaInsets();
  const cart = useCart();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ restaurant: Restaurant }>(`/restaurants/${slug}`)
      .then((res) => setRestaurant(res.restaurant))
      .catch((e) => setError(e instanceof Error ? e.message : 'Chargement impossible.'));
  }, [slug]);

  const add = (item: MenuItem) => {
    if (!restaurant) return;
    const info = { slug: restaurant.slug, name: restaurant.name, delivery_fee: restaurant.delivery_fee };

    if (cart.count > 0 && cart.restaurantSlug && cart.restaurantSlug !== restaurant.slug) {
      Alert.alert(
        'Nouveau panier ?',
        `Ton panier contient des plats de ${cart.restaurantName}. Le vider pour commander ici ?`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Vider et ajouter',
            style: 'destructive',
            onPress: () => {
              cart.clear();
              cart.addItem(item, info);
            },
          },
        ],
      );
      return;
    }
    cart.addItem(item, info);
  };

  const showBar = restaurant && cart.count > 0 && cart.restaurantSlug === restaurant.slug;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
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
              {restaurant.menu_items.map((item) => {
                const qty = cart.quantityOf(item.id);
                return (
                  <View key={item.id} style={styles.item}>
                    {item.image ? (
                      <Image source={{ uri: item.image }} style={styles.itemImage} />
                    ) : (
                      <View style={[styles.itemImage, { backgroundColor: '#E9D3AE' }]} />
                    )}
                    <View style={{ flex: 1, justifyContent: 'space-between' }}>
                      <View>
                        <Text style={styles.itemName}>{item.name}</Text>
                        {item.description ? (
                          <Text style={styles.itemDesc} numberOfLines={2}>{item.description}</Text>
                        ) : null}
                      </View>
                      <View style={styles.itemFooter}>
                        <Text style={styles.itemPrice}>{item.price} MAD</Text>
                        {qty === 0 ? (
                          <Pressable
                            onPress={() => add(item)}
                            style={styles.plus}
                            accessibilityRole="button"
                            accessibilityLabel={`Ajouter ${item.name}`}
                          >
                            <Ionicons name="add" size={22} color={colors.white} />
                          </Pressable>
                        ) : (
                          <View style={styles.stepper}>
                            <Pressable
                              onPress={() => cart.decrement(item.id)}
                              style={styles.minus}
                              accessibilityLabel={`Retirer ${item.name}`}
                            >
                              <Ionicons name="remove" size={20} color={colors.brown} />
                            </Pressable>
                            <Text style={styles.qty}>{qty}</Text>
                            <Pressable
                              onPress={() => add(item)}
                              style={styles.plus}
                              accessibilityLabel={`Ajouter ${item.name}`}
                            >
                              <Ionicons name="add" size={22} color={colors.white} />
                            </Pressable>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                );
              })}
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

      {showBar && (
        <Pressable onPress={() => router.push('/panier' as never)} style={styles.bar} accessibilityRole="button">
          <Text style={styles.barText}>{cart.count} · Voir mon panier</Text>
          <Text style={styles.barText}>{cart.subtotal} MAD</Text>
        </Pressable>
      )}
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
  itemImage: { width: 88, height: 88, borderRadius: 14 },
  itemName: { fontFamily: fonts.bold, fontSize: 14, color: colors.brown },
  itemDesc: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 2 },
  itemFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  itemPrice: { fontFamily: fonts.extrabold, fontSize: 14, color: colors.brown },
  plus: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
  minus: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  qty: { fontFamily: fonts.bold, fontSize: 14, color: colors.brown, minWidth: 18, textAlign: 'center' },
  bar: { position: 'absolute', left: 16, right: 16, bottom: 16, height: 56, borderRadius: 999, backgroundColor: colors.orange, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  barText: { fontFamily: fonts.bold, fontSize: 14, color: colors.white },
});
