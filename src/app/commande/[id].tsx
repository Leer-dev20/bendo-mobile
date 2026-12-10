import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api';
import type { Order, OrderStatus } from '@/lib/types';
import { STATUS_LABEL } from '@/lib/order-status';
import { colors, fonts } from '@/constants/brand';

type IconName = keyof typeof Ionicons.glyphMap;

const STEPS: { key: OrderStatus; label: string; icon: IconName }[] = [
  { key: 'confirmed', label: 'Confirmée', icon: 'checkmark-circle-outline' },
  { key: 'preparing', label: 'En préparation', icon: 'restaurant-outline' },
  { key: 'ready', label: 'Prête', icon: 'bag-handle-outline' },
  { key: 'picked_up', label: 'En livraison', icon: 'bicycle-outline' },
  { key: 'delivered', label: 'Livrée', icon: 'checkmark-done-outline' },
];

function useNow() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

const mmss = (ms: number) => {
  const abs = Math.abs(ms);
  const m = Math.floor(abs / 60000);
  const s = Math.floor((abs % 60000) / 1000);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export default function OrderScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const now = useNow();

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api<{ order: Order }>(`/orders/${id}`);
        if (!cancelled) setOrder(res.order);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Chargement impossible.');
      }
    };
    load();
    const t = setInterval(load, 5000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [id]);

  const active = order && order.status !== 'delivered' && order.status !== 'cancelled';
  const idx = order ? Math.max(0, STEPS.findIndex((s) => s.key === order.status)) : 0;
  const target = order
    ? order.status === 'picked_up'
      ? order.estimated_delivery_at
      : order.estimated_ready_at
    : null;
  const remaining = target ? new Date(target).getTime() - now : null;
  const late = remaining !== null && remaining < 0;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}> 
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 14 }}>
        <View style={styles.header}>
          <Pressable onPress={() => router.navigate('/commandes')} style={styles.back} accessibilityLabel="Retour" accessibilityRole="button">
            <Ionicons name="chevron-back" size={24} color={colors.brown} />
          </Pressable>
          <View>
            <Text style={styles.title}>Commande #{id}</Text>
            {order ? <Text style={styles.sub}>{order.restaurant_name}</Text> : null}
          </View>
        </View>

        {!order && !error && <ActivityIndicator color={colors.orange} style={{ marginTop: 32 }} />}
        {error && !order && <Text style={styles.error}>{error}</Text>}

        {order && (
          <>
            {active ? (
              <View style={[styles.timer, late && styles.timerLate]}>
                <Text style={styles.timerLabel}>{idx >= 3 ? 'Arrivée estimée dans' : 'Prête dans'}</Text>
                <Text style={[styles.timerValue, late && { color: colors.danger }]}>
                  {remaining === null ? '—' : late ? `+${mmss(remaining)}` : mmss(remaining)}
                </Text>
                <Text style={styles.timerSub}>
                  {late ? 'Léger retard, on fait au plus vite' : `Préparation : ${order.prep_minutes} min`}
                </Text>
              </View>
            ) : (
              <View style={styles.timer}>
                <Text style={styles.timerValue}>{STATUS_LABEL[order.status]}</Text>
              </View>
            )}

            {order.status !== 'cancelled' && (
              <View style={styles.steps}>
                {STEPS.map((s, i) => {
                  const done = i <= idx;
                  return (
                    <View key={s.key} style={styles.step}>
                      <View style={[styles.stepIcon, done && styles.stepIconDone]}>
                        <Ionicons name={s.icon} size={18} color={done ? colors.white : colors.muted} />
                      </View>
                      <Text style={[styles.stepLabel, done && { color: colors.brown, fontFamily: fonts.bold }]}>{s.label}</Text>
                    </View>
                  );
                })}
              </View>
            )}

            <View style={styles.card}>
              {order.items.map((it, i) => (
                <View key={i} style={styles.row}>
                  <Text style={styles.rowText}>{it.quantity} × {it.name}</Text>
                  <Text style={styles.rowValue}>{it.price * it.quantity} MAD</Text>
                </View>
              ))}
              <View style={styles.sep} />
              <View style={styles.row}>
                <Text style={styles.rowMuted}>Livraison + service</Text>
                <Text style={styles.rowMuted}>{order.delivery_fee + order.platform_fee} MAD</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalLabel}>{order.total} MAD</Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.rowMuted}>Adresse</Text>
              <Text style={styles.rowText}>{order.address}</Text>
              <Text style={[styles.rowMuted, { marginTop: 8 }]}>Paiement</Text>
              <Text style={styles.rowText}>
                {order.payment_method === 'wallet' ? 'Cagnotte' : 'Cash à la livraison'}
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.brown },
  sub: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
  timer: { alignItems: 'center', borderRadius: 28, padding: 22, backgroundColor: '#FFE9B0', borderWidth: 1, borderColor: '#F2B550' },
  timerLate: { backgroundColor: '#FDE2E2', borderColor: '#F3B6B6' },
  timerLabel: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', color: '#5B3A12' },
  timerValue: { fontFamily: fonts.extrabold, fontSize: 48, color: colors.brown, marginVertical: 2 },
  timerSub: { fontFamily: fonts.regular, fontSize: 12, color: '#5B3A12' },
  steps: { flexDirection: 'row', justifyContent: 'space-between' },
  step: { flex: 1, alignItems: 'center', gap: 4 },
  stepIcon: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  stepIconDone: { backgroundColor: colors.orange, borderColor: colors.orange },
  stepLabel: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, textAlign: 'center' },
  card: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  rowText: { flex: 1, fontFamily: fonts.medium, fontSize: 13, color: colors.brown },
  rowValue: { fontFamily: fonts.bold, fontSize: 13, color: colors.brown },
  rowMuted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  sep: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
  totalLabel: { fontFamily: fonts.extrabold, fontSize: 15, color: colors.brown },
});
