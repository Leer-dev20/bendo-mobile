import { Tabs } from 'expo-router';
import { colors, fonts } from '@/constants/brand';

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.orange,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border, height: 64 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Accueil' }} />
    </Tabs>
  );
}