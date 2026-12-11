import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api';
import type { CourierRequest, CourierStatus } from '@/lib/courier-types';
import { colors, fonts } from '@/constants/brand';

type IconName = keyof typeof Ionicons.glyphMap;

const STEPS: { key: CourierStatus; label: string; icon: IconName }[] = [
  { key: 'searching', label: 'Recherche d’un coursier', icon: 'search-outline' },
  { key: 'assigned', label: 'Coursier assigné', icon: 'bicycle-outline' },
  { key: 'picked_up', label: 'Colis récupéré', icon: 'cube-outline' },
  { key: 'delivered', label: 'Livré', icon: 'checkmark-done-outline' },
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

export default function CourierRequestScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [request, setRequest] = useState<CourierRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const now = useNow();

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await api<{ request: CourierRequest }>(`/courier-requests/${id}`);
        if (!cancelled) setRequest(res.request);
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

  const active = request && request.status !== 'delivered' && request.status !== 'cancelled';
  const idx = request ? Math.max(0, STEPS.findIndex((s) => s.key === request.status)) : 0;
  const target = request
    ? request.status === 'picked_up'
      ? request.estimated_delivery_at
      : request.estimated_pickup_at
    : null;
  const remaining = target ? new Date(target).getTime() - now : null;
  const late = remaining !== null && remaining < 0;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}> 
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 14 }}>
        <View style={styles.header}>
          <Pressable onPress={() => router.navigate('/')} style={styles.back} accessibilityLabel="Retour" accessibilityRole="button">
            <Ionicons name="chevron-back" size={24} color={colors.brown} />
          </Pressable>
          <View>
            <Text style={styles.title}>Course #{id}</Text>
            {request ? <Text style={styles.sub}>{request.from_zone} → {request.to_zone}</Text> : null}
          </View>
        </View>

        {!request && !error && <ActivityIndicator color={colors.orange} style={{ marginTop: 32 }} />}
        {error && !request && <Text style={styles.error}>{error}</Text>}

        {request && (
          <>
            {request.status === 'cancelled' ? (
              <View style={[styles.timer, styles.timerLate]}>
                <Text style={[styles.timerValue, { fontSize: 24, color: colors.danger }]}>Course annulée</Text>
              </View>
            ) : active ? (
              <View style={[styles.timer, late && styles.timerLate]}>
                <Text style={styles.timerLabel}>
                  {request.status === 'picked_up' ? 'Livraison estimée dans' : 'Récupération estimée dans'}
                </Text>
                <Text style={[styles.timerValue, late && { color: colors.danger }]}>
                  {remaining === null ? '—' : late ? `+${mmss(remaining)}` : mmss(remaining)}
                </Text>
              </View>
            ) : (
              <View style={styles.timer}>
                <Text style={[styles.timerValue, { fontSize: 24 }]}>Colis livré</Text>
              </View>
            )}

            {request.status !== 'cancelled' && (
              <View style={styles.card}>
                {STEPS.map((s, i) => {
                  const done = i <= idx;
                  return (
                    <View key={s.key} style={styles.stepRow}>
                      <View style={styles.stepCol}>
                        <View style={[styles.stepIcon, done && styles.stepIconDone]}>
                          <Ionicons name={s.icon} size={18} color={done ? colors.white : colors.muted} />
                        </View>
                        {i < STEPS.length - 1 && <View style={[styles.stepLine, done && { backgroundColor: colors.orange }]} />}
                      </View>
                      <Text style={[styles.stepLabel, done && { color: colors.brown, fontFamily: fonts.bold }]}>{s.label}</Text>
                    </View>
                  );
                })}
              </View>
            )}

            <View style={styles.card}>
              <Text style={styles.rowMuted}>Récupération</Text>
              <Text style={styles.rowText}>{request.pickup_address}</Text>
              <Text style={[styles.rowMuted, { marginTop: 8 }]}>Livraison</Text>
              <Text style={styles.rowText}>{request.dropoff_address}</Text>
              <Text style={[styles.rowMuted, { marginTop: 8 }]}>Destinataire</Text>
              <Text style={styles.rowText}>{request.recipient_name} · {request.recipient_phone}</Text>
              {request.package_description ? (
                <>
                  <Text style={[styles.rowMuted, { marginTop: 8 }]}>Colis</Text>
                  <Text style={styles.rowText}>{request.package_description}</Text>
                </>
              ) : null}
              {request.courier_name ? (
                <>
                  <Text style={[styles.rowMuted, { marginTop: 8 }]}>Coursier</Text>
                  <Text style={styles.rowText}>{request.courier_name}</Text>
                </>
              ) : null}
              <View style={styles.sep} />
              <View style={styles.priceRow}>
                <Text style={styles.rowMuted}>Prix · paiement à la livraison</Text>
                <Text style={styles.price}>{request.price} MAD</Text>
              </View>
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
  card: { backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 14 },
  stepRow: { flexDirection: 'row', gap: 12, minHeight: 52 },
  stepCol: { alignItems: 'center' },
  stepIcon: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  stepIconDone: { backgroundColor: colors.orange, borderColor: colors.orange },
  stepLine: { width: 2, flex: 1, backgroundColor: colors.border, marginVertical: 2 },
  stepLabel: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, paddingTop: 9 },
  rowMuted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  rowText: { fontFamily: fonts.medium, fontSize: 13, color: colors.brown },
  sep: { height: 1, backgroundColor: colors.border, marginVertical: 10 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.orange },
});
