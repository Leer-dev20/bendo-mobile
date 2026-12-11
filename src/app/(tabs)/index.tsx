import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RestaurantCard } from '@/components/restaurant-card';
import { useRestaurants } from '@/lib/use-restaurants';
import { colors, fonts } from '@/constants/brand';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { restaurants, loading, error, reload } = useRestaurants();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 32 }}>
      <Text style={styles.brand}>Bendo</Text>

      <View style={styles.hero}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Nouveau à Casablanca</Text>
        </View>
        <Text style={styles.heroTitle}>Savourez, envoyez, <Text style={{ color: '#9A3412' }}>recevez.</Text></Text>
        <Text style={styles.heroSub}>La super-app logistique de Casa.</Text>
        <Pressable style={styles.heroBtn} onPress={() => router.navigate('/restaurants')}>
          <Text style={styles.heroBtnText}>Voir les restaurants</Text>
        </Pressable>
      </View>

      <Text style={styles.section}>Nos services</Text>
      <View style={styles.services}>
        <Pressable style={styles.service} onPress={() => router.navigate('/restaurants')}>
          <View style={styles.serviceIcon}><Ionicons name="restaurant" size={20} color={colors.white} /></View>
          <Text style={styles.serviceTitle}>Resto</Text>
          <Text style={[styles.serviceBadge, styles.badgeOk]}>Disponible</Text>
        </Pressable>
        <Pressable style={styles.service} onPress={() => router.push('/colis/nouveau')} accessibilityRole="button">
          <View style={styles.serviceIcon}><Ionicons name="cube" size={20} color={colors.white} /></View>
          <Text style={styles.serviceTitle}>Colis</Text>
          <Text style={[styles.serviceBadge, styles.badgeOk]}>Disponible</Text>
        </Pressable>
        <View style={styles.service}>
          <View style={[styles.serviceIcon, styles.iconOff]}><Ionicons name="airplane" size={20} color={colors.muted} /></View>
          <Text style={styles.serviceTitle}>GP</Text>
          <Text style={[styles.serviceBadge, styles.badgeSoon]}>Bientôt</Text>
        </View>
      </View>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionBig}>Les restos qui cartonnent</Text>
        <Pressable onPress={() => router.navigate('/restaurants')} hitSlop={12}>
          <Text style={styles.link}>Tout voir</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.orange} style={{ marginTop: 24 }} />
      ) : error ? (
        <Pressable onPress={reload} style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.link}>Réessayer</Text>
        </Pressable>
      ) : (
        <FlatList
          data={restaurants.slice(0, 5)}
          keyExtractor={(r) => String(r.id)}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
          renderItem={({ item }) => <RestaurantCard restaurant={item} width={250} />}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  brand: { fontFamily: fonts.extrabold, fontSize: 26, color: colors.orange, paddingHorizontal: 20 },
  hero: { margin: 20, marginBottom: 8, backgroundColor: colors.saffronSoft, borderRadius: 28, padding: 22 },
  badge: { alignSelf: 'flex-start', backgroundColor: colors.brown, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  badgeText: { fontFamily: fonts.semibold, fontSize: 11, color: colors.cream },
  heroTitle: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 32, color: colors.brown, marginTop: 12 },
  heroSub: { fontFamily: fonts.regular, fontSize: 13, color: colors.brown, marginTop: 6 },
  heroBtn: { marginTop: 16, height: 48, borderRadius: 999, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
  heroBtnText: { fontFamily: fonts.bold, fontSize: 14, color: colors.white },
  section: { fontFamily: fonts.bold, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', color: colors.muted, paddingHorizontal: 20, marginTop: 16, marginBottom: 10 },
  services: { flexDirection: 'row', gap: 10, paddingHorizontal: 20 },
  service: { flex: 1, backgroundColor: colors.white, borderRadius: 20, borderWidth: 1, borderColor: colors.border, padding: 12 },
  serviceIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
  iconOff: { backgroundColor: '#EFE5D3' },
  serviceTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.brown, marginTop: 8 },
  serviceBadge: { alignSelf: 'flex-start', marginTop: 4, fontFamily: fonts.semibold, fontSize: 11, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden' },
  badgeOk: { color: '#14703F', backgroundColor: '#DDF3E5' },
  badgeSoon: { color: '#5B4A3A', backgroundColor: '#EFE5D3' },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginTop: 24, marginBottom: 12 },
  sectionBig: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.brown },
  link: { fontFamily: fonts.bold, fontSize: 12, color: colors.orange },
  errorBox: { marginHorizontal: 20, padding: 16, borderRadius: 16, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, gap: 6 },
  errorText: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
});