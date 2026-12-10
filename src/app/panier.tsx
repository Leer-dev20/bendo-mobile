import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PLATFORM_FEE, useCart } from '@/context/cart';
import { colors, fonts } from '@/constants/brand';

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const cart = useCart();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.back} accessibilityLabel="Retour" accessibilityRole="button">
          <Ionicons name="chevron-back" size={24} color={colors.brown} />
        </Pressable>
        <View>
          <Text style={styles.title}>Mon panier</Text>
          {cart.restaurantName ? <Text style={styles.sub}>Chez {cart.restaurantName}</Text> : null}
        </View>
      </View>

      {cart.lines.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Ton panier est vide</Text>
          <Text style={styles.emptySub}>Découvre nos restos partenaires.</Text>
          <Pressable onPress={() => router.navigate('/restaurants')} style={styles.cta}>
            <Text style={styles.ctaText}>Voir les restos</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 24, gap: 10 }}>
            {cart.lines.map((l) => (
              <View key={l.id} style={styles.line}>
                {l.image ? (
                  <Image source={{ uri: l.image }} style={styles.lineImage} />
                ) : (
                  <View style={[styles.lineImage, { backgroundColor: '#E9D3AE' }]} />
                )}
                <View style={{ flex: 1, justifyContent: 'space-between' }}>
                  <View style={styles.lineTop}>
                    <Text style={styles.lineName} numberOfLines={2}>{l.name}</Text>
                    <Pressable onPress={() => cart.removeItem(l.id)} hitSlop={10} accessibilityLabel={`Supprimer ${l.name}`}>
                      <Ionicons name="trash-outline" size={20} color={colors.muted} />
                    </Pressable>
                  </View>
                  <View style={styles.lineBottom}>
                    <View style={styles.stepper}>
                      <Pressable onPress={() => cart.decrement(l.id)} style={styles.minus} accessibilityLabel="Retirer un">
                        <Ionicons name="remove" size={20} color={colors.brown} />
                      </Pressable>
                      <Text style={styles.qty}>{l.quantity}</Text>
                      <Pressable
                        onPress={() =>
                          cart.addItem(
                            { id: l.id, name: l.name, price: l.price, image: l.image, description: null },
                            { slug: cart.restaurantSlug ?? '', name: cart.restaurantName ?? '', delivery_fee: cart.deliveryFee },
                          )
                        }
                        style={styles.plus}
                        accessibilityLabel="Ajouter un"
                      >
                        <Ionicons name="add" size={22} color={colors.white} />
                      </Pressable>
                    </View>
                    <Text style={styles.linePrice}>{l.price * l.quantity} MAD</Text>
                  </View>
                </View>
              </View>
            ))}

            <View style={styles.summary}>
              <Row label="Sous-total" value={`${cart.subtotal} MAD`} />
              <Row label="Livraison" value={`${cart.deliveryFee} MAD`} />
              <Row label="Frais de service" value={`${PLATFORM_FEE} MAD`} />
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>{cart.total} MAD</Text>
              </View>
            </View>
          </ScrollView>

          <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
            <Pressable onPress={() => router.push('/checkout')} style={styles.cta} accessibilityRole="button">
              <Text style={styles.ctaText}>Passer la commande · {cart.total} MAD</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 8 },
  back: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.brown },
  sub: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.brown },
  emptySub: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginTop: 4, marginBottom: 20 },
  line: { flexDirection: 'row', gap: 12, backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 10 },
  lineImage: { width: 80, height: 80, borderRadius: 14 },
  lineTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  lineName: { flex: 1, fontFamily: fonts.bold, fontSize: 14, color: colors.brown },
  lineBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  linePrice: { fontFamily: fonts.extrabold, fontSize: 14, color: colors.brown },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  qty: { fontFamily: fonts.bold, fontSize: 14, color: colors.brown, minWidth: 18, textAlign: 'center' },
  plus: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
  minus: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  summary: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 6, marginTop: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  rowLabel: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  rowValue: { fontFamily: fonts.semibold, fontSize: 13, color: colors.brown },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8, marginTop: 4 },
  totalLabel: { fontFamily: fonts.bold, fontSize: 15, color: colors.brown },
  totalValue: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.brown },
  footer: { paddingHorizontal: 16, paddingTop: 10, backgroundColor: colors.cream, borderTopWidth: 1, borderTopColor: colors.border },
  cta: { height: 56, borderRadius: 999, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  ctaText: { fontFamily: fonts.bold, fontSize: 15, color: colors.white },
});
