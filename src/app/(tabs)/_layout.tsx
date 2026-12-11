import { StyleSheet, Pressable, Text, View, Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '@/constants/brand';

type IconName = keyof typeof Ionicons.glyphMap;

type GlassTabBarProps = {
  state: { index: number; routes: Array<{ key: string; name: string }> };
  descriptors: Record<string, { options: { title?: string } }>;
  emitter: {
    emit: (event: any) => any;
  };
  navigateToTab: (routeKey: string) => void;
};

const ICONS: Record<string, { off: IconName; on: IconName }> = {
  index: { off: 'home-outline', on: 'home' },
  restaurants: { off: 'restaurant-outline', on: 'restaurant' },
  commandes: { off: 'receipt-outline', on: 'receipt' },
  profil: { off: 'person-outline', on: 'person' },
};

function GlassTabBar({ state, descriptors, emitter, navigateToTab }: GlassTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]} pointerEvents="box-none">
      <View style={styles.shadow}>
        <BlurView intensity={50} tint="light" style={styles.glass}>
          <View style={styles.sheen} pointerEvents="none" />
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            const { options } = descriptors[route.key];
            const label = (options.title ?? route.name) as string;
            const icon = ICONS[route.name] ?? ICONS.index;

            const onPress = () => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            };

            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                style={styles.item}
                accessibilityRole="button"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={label}
              >
                <View style={[styles.pill, focused && styles.pillActive]}>
                  <Ionicons
                    name={focused ? icon.on : icon.off}
                    size={22}
                    color={focused ? colors.orange : colors.brown}
                  />
                  {focused ? <Text style={styles.label}>{label}</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </BlurView>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <GlassTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: 'Accueil' }} />
      <Tabs.Screen name="restaurants" options={{ title: 'Restos' }} />
      <Tabs.Screen name="commandes" options={{ title: 'Commandes' }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16 },
  shadow: {
    borderRadius: 34,
    shadowColor: colors.brown,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 14,
  },
  glass: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 68,
    paddingHorizontal: 8,
    borderRadius: 34,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.75)',
    backgroundColor: Platform.OS === 'android' ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.25)',
  },
  sheen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 68 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    minWidth: 44,
    paddingHorizontal: 12,
    borderRadius: 22,
  },
  pillActive: {
    backgroundColor: 'rgba(255,210,90,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.8)',
  },
  label: { fontFamily: fonts.bold, fontSize: 12, color: colors.orange },
});