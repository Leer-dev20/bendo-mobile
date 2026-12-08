import { Pressable, Text, View } from 'react-native';
import { useAuth } from '@/context/auth';
import { colors, fonts } from '@/constants/brand';

export default function HomeScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Text style={{ fontFamily: fonts.extrabold, fontSize: 24, color: colors.brown }}>Bonjour {user?.name}</Text>
      <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginTop: 6 }}>
        Connecté à Bendo ({user?.role ?? 'user'})
      </Text>
      <Pressable
        onPress={logout}
        style={{ marginTop: 24, height: 48, paddingHorizontal: 28, borderRadius: 999, backgroundColor: colors.orange, justifyContent: 'center' }}
      >
        <Text style={{ fontFamily: fonts.bold, color: colors.white }}>Se déconnecter</Text>
      </Pressable>
    </View>
  );
}