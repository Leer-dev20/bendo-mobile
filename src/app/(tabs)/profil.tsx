import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth';
import { useCart } from '@/context/cart';
import type { Wallet } from '@/lib/types';
import { colors, fonts } from '@/constants/brand';

type IconName = keyof typeof Ionicons.glyphMap;

const ROLE_LABEL: Record<string, string> = {
  user: 'Client',
  courier: 'Coursier',
  admin: 'Administrateur',
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const cart = useCart();
  const [wallet, setWallet] = useState<Wallet | null>(null);

  useFocusEffect(
    useCallback(() => {
      api<{ wallet: Wallet }>('/wallet')
        .then((res) => setWallet(res.wallet))
        .catch(() => setWallet(null));
    }, []),
  );

  const initials = (user?.name ?? '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const confirmLogout = () => {
    Alert.alert('Se déconnecter ?', 'Ton panier sera vidé.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Se déconnecter',
        style: 'destructive',
        onPress: async () => {
          cart.clear();
          await logout();
        },
      },
    ]);
  };

  const soon = () => Alert.alert('Bientôt disponible', 'Cette fonctionnalité arrive très vite.');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={[styles.hero, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.heroTitle}>Mon profil</Text>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{ROLE_LABEL[user?.role ?? 'user'] ?? 'Client'}</Text>
        </View>
      </View>

      <View style={styles.walletCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.walletLabel}>Ma cagnotte</Text>
          <Text style={styles.walletValue}>{wallet ? `${wallet.balance} MAD` : '—'}</Text>
          <Text style={styles.walletHint}>Utilisable au paiement de tes commandes</Text>
        </View>
        <View style={styles.walletIcon}>
          <Ionicons name="wallet-outline" size={26} color={colors.white} />
        </View>
      </View>

      <Text style={styles.section}>Mon activité</Text>
      <View style={styles.group}>
        <MenuRow icon="receipt-outline" label="Mes commandes" onPress={() => router.navigate('/commandes')} />
        <MenuRow icon="restaurant-outline" label="Découvrir les restos" onPress={() => router.navigate('/restaurants')} last />
      </View>

      <Text style={styles.section}>Compte</Text>
      <View style={styles.group}>
        <MenuRow icon="person-outline" label="Informations personnelles" onPress={soon} soon />
        <MenuRow icon="location-outline" label="Mes adresses" onPress={soon} soon />
        <MenuRow icon="help-circle-outline" label="Aide et support" onPress={soon} soon last />
      </View>

      <Pressable onPress={confirmLogout} style={styles.logout} accessibilityRole="button">
        <Ionicons name="log-out-outline" size={20} color={colors.danger} />
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </Pressable>

      <Text style={styles.version}>Bendo · version 1.0</Text>
    </ScrollView>
  );
}

function MenuRow({
  icon,
  label,
  onPress,
  soon,
  last,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  soon?: boolean;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.row, !last && styles.rowBorder]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={20} color={colors.orange} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      {soon ? (
        <View style={styles.soon}>
          <Text style={styles.soonText}>Bientôt</Text>
        </View>
      ) : null}
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  hero: {
    backgroundColor: colors.saffronSoft,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 64,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  heroTitle: { alignSelf: 'flex-start', fontFamily: fonts.extrabold, fontSize: 22, color: colors.brown, marginBottom: 16 },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.white,
  },
  avatarText: { fontFamily: fonts.extrabold, fontSize: 30, color: colors.white },
  name: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.brown, marginTop: 12 },
  email: { fontFamily: fonts.regular, fontSize: 13, color: colors.brown, opacity: 0.8, marginTop: 2 },
  roleBadge: { marginTop: 10, backgroundColor: colors.brown, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 5 },
  roleText: { fontFamily: fonts.semibold, fontSize: 11, color: colors.cream },

  walletCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -40,
    marginHorizontal: 20,
    backgroundColor: colors.orange,
    borderRadius: 26,
    padding: 20,
  },
  walletLabel: { fontFamily: fonts.semibold, fontSize: 12, color: '#FFE9D6' },
  walletValue: { fontFamily: fonts.extrabold, fontSize: 32, color: colors.white, marginTop: 2 },
  walletHint: { fontFamily: fonts.regular, fontSize: 11, color: '#FFE9D6', marginTop: 2 },
  walletIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },

  section: {
    fontFamily: fonts.bold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.muted,
    marginHorizontal: 24,
    marginTop: 24,
    marginBottom: 8,
  },
  group: { marginHorizontal: 20, backgroundColor: colors.white, borderRadius: 22, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#FDEBDD', alignItems: 'center', justifyContent: 'center' },
  rowLabel: { flex: 1, fontFamily: fonts.semibold, fontSize: 14, color: colors.brown },
  soon: { backgroundColor: '#EFE5D3', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  soonText: { fontFamily: fonts.semibold, fontSize: 10, color: '#5B4A3A' },

  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 28,
    height: 54,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: colors.danger,
    backgroundColor: colors.white,
  },
  logoutText: { fontFamily: fonts.bold, fontSize: 15, color: colors.danger },
  version: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, textAlign: 'center', marginTop: 16 },
});
