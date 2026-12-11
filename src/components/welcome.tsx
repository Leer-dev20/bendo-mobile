import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '@/constants/brand';

const ICON = require('../../assets/images/bendo-icon.png');
const { width: W } = Dimensions.get('window');

type IconName = keyof typeof Ionicons.glyphMap;

const SLIDES: { key: string; icon: IconName; title: string; accent: string; text: string }[] = [
  {
    key: 'savourez',
    icon: 'restaurant',
    title: 'Savourez',
    accent: 'le goût du pays',
    text: 'Tajine, yassa, thiéboudienne : les meilleurs restos de Casablanca livrés chauds chez toi.',
  },
  {
    key: 'envoyez',
    icon: 'bicycle',
    title: 'Envoyez',
    accent: 'en un instant',
    text: 'Bientôt : un coursier moto récupère et livre tes colis partout en ville.',
  },
  {
    key: 'recevez',
    icon: 'time',
    title: 'Recevez',
    accent: 'en direct',
    text: 'Suis ta commande minute par minute, avec un chrono, jusqu’à ta porte.',
  },
];

export function Welcome({ onDone }: { onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);
  const float = useRef(new Animated.Value(0)).current;
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(appear, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1800, useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ]),
    ).start();
  }, [appear, float]);

  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -10] });
  const last = index === SLIDES.length - 1;

  const next = () => {
    if (last) return onDone();
    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.blob, styles.blobA]} />
      <View style={[styles.blob, styles.blobB]} />

      <Animated.View style={[styles.top, { paddingTop: insets.top + 16, opacity: appear }]}> 
        <View style={styles.brandRow}>
          <View style={styles.smallIcon}>
            <Image source={ICON} style={{ width: '100%', height: '100%' }} />
          </View>
          <Text style={styles.brand}>BENDO</Text>
        </View>
        <Pressable onPress={onDone} hitSlop={12} accessibilityRole="button" accessibilityLabel="Passer">
          <Text style={styles.skip}>Passer</Text>
        </Pressable>
      </Animated.View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / W))}
        style={{ flexGrow: 0 }}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <Animated.View style={[styles.hero, { transform: [{ translateY }] }]}> 
              <View style={styles.ring2} />
              <View style={styles.ring1} />
              <View style={styles.heroIcon}>
                <Ionicons name={item.icon} size={64} color={colors.white} />
              </View>
            </Animated.View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.accent}>{item.accent}</Text>
            <Text style={styles.text}>{item.text}</Text>
          </View>
        )}
      />

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 20 }]}> 
        <View style={styles.dots}>
          {SLIDES.map((s, i) => (
            <View key={s.key} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>

        <Pressable onPress={next} style={styles.cta} accessibilityRole="button">
          <Text style={styles.ctaText}>{last ? 'Commencer' : 'Suivant'}</Text>
          <Ionicons name="arrow-forward" size={20} color={colors.brown} />
        </Pressable>

        <Pressable onPress={onDone} hitSlop={10} accessibilityRole="button">
          <Text style={styles.login}>
            J’ai déjà un compte · <Text style={{ color: colors.saffron, fontFamily: fonts.bold }}>Me connecter</Text>
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.splash },
  blob: { position: 'absolute', borderRadius: 999 },
  blobA: { width: 320, height: 320, top: -90, right: -110, backgroundColor: colors.orange, opacity: 0.35 },
  blobB: { width: 260, height: 260, bottom: 120, left: -130, backgroundColor: colors.saffron, opacity: 0.12 },

  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  smallIcon: { width: 36, height: 36, borderRadius: 10, overflow: 'hidden' },
  brand: { fontFamily: fonts.extrabold, fontSize: 18, letterSpacing: 5, color: colors.white },
  skip: { fontFamily: fonts.semibold, fontSize: 13, color: 'rgba(255,255,255,0.7)' },

  slide: { width: W, alignItems: 'center', paddingHorizontal: 32, paddingTop: 40 },
  hero: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center', marginBottom: 36 },
  ring2: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,199,44,0.10)' },
  ring1: { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,199,44,0.18)' },
  heroIcon: {
    width: 116,
    height: 116,
    borderRadius: 34,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.35)',
    shadowColor: colors.orange,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.55,
    shadowRadius: 22,
  },
  title: { fontFamily: fonts.extrabold, fontSize: 38, color: colors.white },
  accent: { fontFamily: fonts.bold, fontSize: 22, color: colors.saffron, marginTop: -2 },
  text: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, color: 'rgba(255,255,255,0.75)', textAlign: 'center', marginTop: 14, maxWidth: 300 },

  bottom: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: 24, gap: 18 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.3)' },
  dotActive: { width: 28, backgroundColor: colors.saffron },
  cta: {
    height: 58,
    borderRadius: 999,
    backgroundColor: colors.saffron,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: colors.saffron,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
  },
  ctaText: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.brown },
  login: { fontFamily: fonts.medium, fontSize: 13, color: 'rgba(255,255,255,0.75)', textAlign: 'center' },
});
