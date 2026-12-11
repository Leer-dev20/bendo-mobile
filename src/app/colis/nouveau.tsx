import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api';
import type { CourierRequest, Zone, ZoneRate } from '@/lib/courier-types';
import { colors, fonts } from '@/constants/brand';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function NewCourierRequestScreen() {
  const insets = useSafeAreaInsets();
  const [zones, setZones] = useState<Zone[]>([]);
  const [rates, setRates] = useState<ZoneRate[]>([]);
  const [loading, setLoading] = useState(true);

  const [fromZone, setFromZone] = useState<number | null>(null);
  const [toZone, setToZone] = useState<number | null>(null);
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [description, setDescription] = useState('');

  const [locating, setLocating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ zones: Zone[]; rates: ZoneRate[] }>('/zones')
      .then((res) => {
        setZones(res.zones);
        setRates(res.rates);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Chargement impossible.'))
      .finally(() => setLoading(false));
  }, []);

  const price = useMemo(() => {
    if (fromZone === null || toZone === null) return null;
    return rates.find((r) => r.from_zone_id === fromZone && r.to_zone_id === toZone)?.price ?? null;
  }, [fromZone, toZone, rates]);

  const fillWithMyPosition = async () => {
    setError(null);
    setLocating(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        setError('Autorise la localisation pour utiliser ta position.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const [place] = await Location.reverseGeocodeAsync(pos.coords);

      const parts = [place?.name ?? place?.street, place?.district ?? place?.subregion, place?.city].filter(
        (p): p is string => !!p,
      );
      setPickup(
        parts.length
          ? Array.from(new Set(parts)).join(', ')
          : `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`,
      );

      const candidates = [place?.district, place?.subregion, place?.name, place?.street, place?.city].filter(
        (p): p is string => !!p,
      );
      const matched = zones.find((z) => candidates.some((c) => norm(c).includes(norm(z.name))));
      if (matched) setFromZone(matched.id);
    } catch {
      setError('Impossible de récupérer ta position. Saisis ton adresse.');
    } finally {
      setLocating(false);
    }
  };

  const canSubmit =
    fromZone !== null &&
    toZone !== null &&
    !!pickup.trim() &&
    !!dropoff.trim() &&
    !!recipientName.trim() &&
    !!recipientPhone.trim() &&
    !busy;

  const submit = async () => {
    if (!canSubmit) return;
    setError(null);
    setBusy(true);
    try {
      const res = await api<{ request: CourierRequest }>('/courier-requests', {
        method: 'POST',
        body: {
          from_zone_id: fromZone,
          to_zone_id: toZone,
          pickup_address: pickup.trim(),
          dropoff_address: dropoff.trim(),
          recipient_name: recipientName.trim(),
          recipient_phone: recipientPhone.trim(),
          package_description: description.trim() || null,
        },
      });
      router.replace({ pathname: '/colis/[id]', params: { id: String(res.request.id) } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Demande impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={[styles.screen, { paddingTop: insets.top + 8 }]}
        contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 14 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.back} accessibilityLabel="Retour" accessibilityRole="button">
            <Ionicons name="chevron-back" size={24} color={colors.brown} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Envoyer un colis</Text>
            <Text style={styles.sub}>Un coursier récupère et livre ton colis à Casablanca.</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.orange} style={{ marginTop: 24 }} />
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Trajet</Text>
              <ZonePicker label="Départ" zones={zones} value={fromZone} onChange={setFromZone} />
              <ZonePicker label="Arrivée" zones={zones} value={toZone} onChange={setToZone} />
              {price !== null && (
                <View style={styles.priceBox}>
                  <Text style={styles.priceLabel}>Prix estimé</Text>
                  <Text style={styles.priceValue}>{price} MAD</Text>
                </View>
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Adresses précises</Text>
              <View>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Adresse de récupération</Text>
                  <Pressable onPress={fillWithMyPosition} disabled={locating} hitSlop={10} accessibilityRole="button">
                    <Text style={styles.link}>{locating ? 'Localisation...' : 'Ma position'}</Text>
                  </Pressable>
                </View>
                <TextInput
                  style={styles.input}
                  value={pickup}
                  onChangeText={setPickup}
                  placeholder="Ex : 12 rue des Fleurs, Maârif"
                  placeholderTextColor={colors.muted}
                  accessibilityLabel="Adresse de récupération"
                />
              </View>
              <Field
                label="Adresse de livraison"
                value={dropoff}
                onChangeText={setDropoff}
                placeholder="Ex : 45 avenue Hassan II, Gauthier"
              />
              <Field
                label="Description du colis (optionnel)"
                value={description}
                onChangeText={setDescription}
                placeholder="Ex : enveloppe de documents, petit paquet"
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Destinataire</Text>
              <Field label="Nom" value={recipientName} onChangeText={setRecipientName} placeholder="Nom du destinataire" />
              <Field
                label="Téléphone"
                value={recipientPhone}
                onChangeText={setRecipientPhone}
                placeholder="+212 6 12 34 56 78"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.payBox}>
              <Ionicons name="cash-outline" size={20} color={colors.orange} />
              <View style={{ flex: 1 }}>
                <Text style={styles.payTitle}>Paiement à la livraison</Text>
                <Text style={styles.paySub}>Tu règles en espèces au coursier.</Text>
              </View>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable
              onPress={submit}
              disabled={!canSubmit}
              style={[styles.cta, !canSubmit && { opacity: 0.5 }]}
              accessibilityRole="button"
            >
              {busy ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.ctaText}>{price !== null ? `Commander · ${price} MAD` : 'Commander la course'}</Text>
              )}
            </Pressable>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ZonePicker({
  label,
  zones,
  value,
  onChange,
}: {
  label: string;
  zones: Zone[];
  value: number | null;
  onChange: (id: number) => void;
}) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {zones.map((z) => {
          const active = value === z.id;
          return (
            <Pressable
              key={z.id}
              onPress={() => onChange(z.id)}
              style={[styles.chip, active && styles.chipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{z.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'phone-pad';
}) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboardType}
        accessibilityLabel={label}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.brown },
  sub: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  card: { backgroundColor: colors.white, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 12 },
  cardTitle: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', color: colors.muted },
  label: { fontFamily: fonts.semibold, fontSize: 12, color: colors.brown, marginBottom: 6 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { fontFamily: fonts.bold, fontSize: 12, color: colors.orange, textDecorationLine: 'underline', marginBottom: 6 },
  input: { height: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingHorizontal: 14, fontFamily: fonts.medium, fontSize: 14, color: colors.brown, backgroundColor: colors.white },
  chip: { height: 44, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, justifyContent: 'center' },
  chipActive: { backgroundColor: colors.brown, borderColor: colors.brown },
  chipText: { fontFamily: fonts.bold, fontSize: 12, color: colors.brown },
  chipTextActive: { color: colors.cream },
  priceBox: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FDEBDD', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 },
  priceLabel: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted },
  priceValue: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.orange },
  payBox: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white, borderRadius: 18, borderWidth: 2, borderColor: colors.orange, padding: 14 },
  payTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.brown },
  paySub: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
  cta: { height: 56, borderRadius: 999, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  ctaText: { fontFamily: fonts.bold, fontSize: 15, color: colors.white },
});
