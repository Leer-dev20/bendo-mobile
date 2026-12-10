import { useEffect, useState } from 'react';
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
import { useAuth } from '@/context/auth';
import { PLATFORM_FEE, useCart } from '@/context/cart';
import type { Order, Wallet } from '@/lib/types';
import { colors, fonts } from '@/constants/brand';

export default function CheckoutScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const cart = useCart();

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [payment, setPayment] = useState<'cash' | 'wallet'>('cash');
  const [balance, setBalance] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ wallet: Wallet }>('/wallet')
      .then((res) => setBalance(res.wallet.balance))
      .catch(() => setBalance(null));
  }, []);

  const walletInsufficient = payment === 'wallet' && (balance ?? 0) < cart.total;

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
      setAddress(
        parts.length
          ? Array.from(new Set(parts)).join(', ')
          : `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`,
      );
    } catch {
      setError('Impossible de récupérer ta position. Saisis ton adresse.');
    } finally {
      setLocating(false);
    }
  };

  const submit = async () => {
    if (!cart.restaurantSlug || cart.lines.length === 0) return;
    setError(null);
    setBusy(true);
    try {
      const res = await api<{ order: Order }>('/orders', {
        method: 'POST',
        body: {
          restaurant_slug: cart.restaurantSlug,
          customer_name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          notes: notes.trim() || null,
          payment_method: payment,
          items: cart.lines.map((l) => ({ id: l.id, quantity: l.quantity })),
        },
      });
      cart.clear();
      router.replace({ pathname: '/commande/[id]' as never, params: { id: String(res.order.id) } });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Commande impossible.');
    } finally {
      setBusy(false);
    }
  };

  if (cart.lines.length === 0) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + 8, alignItems: 'center', justifyContent: 'center', padding: 24 }]}> 
        <Text style={styles.title}>Ton panier est vide</Text>
        <Pressable onPress={() => router.navigate('/restaurants')} style={[styles.cta, { marginTop: 20 }]}> 
          <Text style={styles.ctaText}>Voir les restos</Text>
        </Pressable>
      </View>
    );
  }

  const canSubmit = !!name.trim() && !!phone.trim() && !!address.trim() && !walletInsufficient && !busy;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={[styles.screen, { paddingTop: insets.top + 8 }]}
        contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 12 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.back} accessibilityLabel="Retour" accessibilityRole="button">
            <Ionicons name="chevron-back" size={24} color={colors.brown} />
          </Pressable>
          <View>
            <Text style={styles.title}>Validation</Text>
            <Text style={styles.sub}>Commande chez {cart.restaurantName}</Text>
          </View>
        </View>

        <Field label="Nom complet" value={name} onChangeText={setName} placeholder="Aïssatou Diop" />
        <Field label="Téléphone" value={phone} onChangeText={setPhone} placeholder="+212 6 12 34 56 78" keyboardType="phone-pad" />

        <View>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Adresse de livraison</Text>
            <Pressable onPress={fillWithMyPosition} disabled={locating} hitSlop={10} accessibilityRole="button">
              <Text style={styles.link}>{locating ? 'Localisation...' : 'Ma position'}</Text>
            </Pressable>
          </View>
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
            placeholder="Rue, immeuble, étage - Casablanca"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Adresse de livraison"
          />
        </View>

        <Field label="Instructions (optionnel)" value={notes} onChangeText={setNotes} placeholder="Code porte, étage, allergies..." />

        <Text style={[styles.label, { marginTop: 4 }]}>Mode de paiement</Text>
        <PayOption
          active={payment === 'cash'}
          onPress={() => setPayment('cash')}
          title="À la livraison"
          sub="Espèces directement au livreur"
        />
        <PayOption
          active={payment === 'wallet'}
          onPress={() => setPayment('wallet')}
          title="Cagnotte"
          sub={balance === null ? 'Solde indisponible' : `Solde : ${balance} MAD${walletInsufficient ? ' - insuffisant' : ''}`}
          warning={walletInsufficient}
        />

        <View style={styles.summary}>
          <Row label="Sous-total" value={`${cart.subtotal} MAD`} />
          <Row label="Livraison" value={`${cart.deliveryFee} MAD`} />
          <Row label="Frais de service" value={`${PLATFORM_FEE} MAD`} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{cart.total} MAD</Text>
          </View>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable
          onPress={submit}
          disabled={!canSubmit}
          style={[styles.cta, !canSubmit && { opacity: 0.5 }]}
          accessibilityRole="button"
        >
          {busy ? <ActivityIndicator color={colors.white} /> : <Text style={styles.ctaText}>Confirmer ma commande · {cart.total} MAD</Text>}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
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

function PayOption({
  active,
  onPress,
  title,
  sub,
  warning,
}: {
  active: boolean;
  onPress: () => void;
  title: string;
  sub: string;
  warning?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.pay, active && styles.payActive]} accessibilityRole="radio" accessibilityState={{ selected: active }}>
      <View style={{ flex: 1 }}>
        <Text style={styles.payTitle}>{title}</Text>
        <Text style={[styles.paySub, warning && { color: colors.danger }]}>{sub}</Text>
      </View>
      <View style={[styles.radio, active && styles.radioActive]} />
    </Pressable>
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.brown },
  sub: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  label: { fontFamily: fonts.semibold, fontSize: 12, color: colors.brown, marginBottom: 4 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { fontFamily: fonts.bold, fontSize: 12, color: colors.orange, textDecorationLine: 'underline' },
  input: { height: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingHorizontal: 14, fontFamily: fonts.medium, fontSize: 14, color: colors.brown, backgroundColor: colors.white },
  pay: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.white, paddingHorizontal: 14 },
  payActive: { borderColor: colors.orange, borderWidth: 2, backgroundColor: '#FDEBDD' },
  payTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.brown },
  paySub: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#C9B99F' },
  radioActive: { borderColor: colors.orange, backgroundColor: colors.orange },
  summary: { backgroundColor: colors.white, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  rowLabel: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  rowValue: { fontFamily: fonts.semibold, fontSize: 13, color: colors.brown },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8, marginTop: 4 },
  totalLabel: { fontFamily: fonts.bold, fontSize: 15, color: colors.brown },
  totalValue: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.brown },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
  cta: { height: 56, borderRadius: 999, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  ctaText: { fontFamily: fonts.bold, fontSize: 15, color: colors.white },
});
