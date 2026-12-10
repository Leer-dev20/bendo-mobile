import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api';
import type { Order } from '@/lib/types';
import { STATUS_COLORS, STATUS_LABEL } from '@/lib/order-status';
import { colors, fonts } from '@/constants/brand';

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await api<{ orders: Order[] }>('/orders');
      setOrders(res.orders);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Chargement impossible.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}> 
      <Text style={styles.title}>Mes commandes</Text>

      {loading ? (
        <ActivityIndicator color={colors.orange} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => String(o.id)}
          contentContainerStyle={{ padding: 20, paddingTop: 12, paddingBottom: 32, gap: 12 }}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListHeaderComponent={error ? <Text style={styles.error}>{error}</Text> : undefined}
          ListEmptyComponent={!error ? <Text style={styles.empty}>Aucune commande pour l'instant.</Text> : undefined}
          renderItem={({ item }) => {
            const c = STATUS_COLORS[item.status];
            return (
              <Pressable
                onPress={() => router.push({ pathname: '/commande/[id]' as never, params: { id: String(item.id) } })}
                style={styles.card}
                accessibilityRole="button"
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.name} numberOfLines={1}>{item.restaurant_name}</Text>
                  <Text style={styles.meta}>
                    #{item.id} · {new Date(item.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                  </Text>
                  <View style={[styles.badge, { backgroundColor: c.bg }]}>
                    <Text style={[styles.badgeText, { color: c.fg }]}>{STATUS_LABEL[item.status]}</Text>
                  </View>
                </View>
                <Text style={styles.total}>{item.total} MAD</Text>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  title: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.brown, paddingHorizontal: 20 },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger, marginBottom: 8 },
  empty: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 24 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 14 },
  name: { fontFamily: fonts.bold, fontSize: 15, color: colors.brown },
  meta: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 2 },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, marginTop: 8 },
  badgeText: { fontFamily: fonts.semibold, fontSize: 11 },
  total: { fontFamily: fonts.extrabold, fontSize: 15, color: colors.brown },
});
