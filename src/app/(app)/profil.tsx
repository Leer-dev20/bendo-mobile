import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/auth';
import { colors, fonts } from '@/constants/brand';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <Text style={styles.title}>Mon profil</Text>
      <View style={styles.card}>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.role}>Compte : {user?.role ?? 'user'}</Text>
      </View>
      <Pressable onPress={logout} style={styles.logout} accessibilityRole="button">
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
  logout: { marginTop: 24, height: 52, borderRadius: 999, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
  logoutText: { fontFamily: fonts.bold, fontSize: 15, color: colors.white },
});
