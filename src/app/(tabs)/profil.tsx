import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '@/lib/api';
import { useAuth } from '@/context/auth';
import { useCart } from '@/context/cart';
import type { Wallet } from '@/lib/types';
import { colors, fonts } from '@/constants/brand';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const cart = useCart();
  const [balance, setBalance] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      api<{ wallet: Wallet }>('/wallet')
        .then((res) => setBalance(res.wallet.balance))
        .catch(() => setBalance(null));
    }, []),
  );

  const signOut = async () => {
    cart.clear();
    await logout();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <Text style={styles.title}>Mon profil</Text>

      <View style={styles.card}>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.role}>Compte : {user?.role ?? 'user'}</Text>
      </View>

      <View style={styles.wallet}>
        <Text style={styles.walletLabel}>Ma cagnotte</Text>
        <Text style={styles.walletValue}>{balance === null ? '—' : `${balance} MAD`}</Text>
      </View>

      <Pressable onPress={signOut} style={styles.logout} accessibilityRole="button">
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream, paddingHorizontal: 20 },
  title: { fontFamily: fonts.extrabold, fontSize: 24, color: colors.brown, marginBottom: 16 },
  card: { backgroundColor: colors.white, borderRadius: 24, borderWidth: 1, borderColor: colors.border, padding: 18, gap: 4 },
  name: { fontFamily: fonts.bold, fontSize: 18, color: colors.brown },
  email: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  role: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted, marginTop: 6 },
  wallet: { marginTop: 14, backgroundColor: colors.orange, borderRadius: 24, padding: 18 },
  walletLabel: { fontFamily: fonts.semibold, fontSize: 12, color: '#FFE9D6' },
  walletValue: { fontFamily: fonts.extrabold, fontSize: 30, color: colors.white, marginTop: 2 },
  logout: { marginTop: 24, height: 52, borderRadius: 999, borderWidth: 2, borderColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
  logoutText: { fontFamily: fonts.bold, fontSize: 15, color: colors.orange },
});
