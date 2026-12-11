import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from '@expo-google-fonts/poppins';
import { AuthProvider, useAuth } from '@/context/auth';
import { CartProvider } from '@/context/cart';
import { Splash } from '@/components/splash';
import { Welcome } from '@/components/welcome';
import { colors } from '@/constants/brand';

const SEEN_KEY = 'bendo_onboarding_v1';

function RootNavigator() {
  const { user, loading } = useAuth();
  const [splashDone, setSplashDone] = useState(false);
  const [seen, setSeen] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(SEEN_KEY)
      .then((v) => setSeen(v === '1'))
      .catch(() => setSeen(true));
  }, []);

  const finishWelcome = () => {
    AsyncStorage.setItem(SEEN_KEY, '1').catch(() => {});
    setSeen(true);
  };

  if (!splashDone) {
    return <Splash onFinish={() => setSplashDone(true)} />;
  }

  if (loading || seen === null) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.splash }}>
        <ActivityIndicator color={colors.saffron} size="large" />
      </View>
    );
  }

  if (!user && !seen) {
    return <Welcome onDone={finishWelcome} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="restaurant/[slug]" />
        <Stack.Screen name="panier" />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="commande/[id]" />
        <Stack.Screen name="colis/nouveau" />
        <Stack.Screen name="colis/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: colors.splash }} />;
  }

  return (
    <AuthProvider>
      <CartProvider>
        <RootNavigator />
      </CartProvider>
    </AuthProvider>
  );
}