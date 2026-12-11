import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/constants/brand';

const ICON = require('../../assets/images/bendo-icon.png');

export function Splash({ onFinish }: { onFinish: () => void }) {
  const scale = useRef(new Animated.Value(0.4)).current;
  const iconOpacity = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const wordOpacity = useRef(new Animated.Value(0)).current;
  const wordY = useRef(new Animated.Value(16)).current;
  const tagOpacity = useRef(new Animated.Value(0)).current;
  const exit = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    ).start();

    Animated.sequence([
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }),
        Animated.timing(iconOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(wordOpacity, { toValue: 1, duration: 450, useNativeDriver: true }),
        Animated.timing(wordY, { toValue: 0, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.timing(tagOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();

    const t = setTimeout(() => {
      Animated.timing(exit, { toValue: 0, duration: 350, useNativeDriver: true }).start(() => onFinish());
    }, 2600);

    return () => clearTimeout(t);
  }, [exit, glow, iconOpacity, onFinish, scale, tagOpacity, wordOpacity, wordY]);

  const glowScale = glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] });
  const glowOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.12] });

  return (
    <Animated.View style={[styles.screen, { opacity: exit }]}>
      <View style={styles.center}>
        <Animated.View style={[styles.glow, { opacity: glowOpacity, transform: [{ scale: glowScale }] }]} />
        <Animated.View style={[styles.iconWrap, { opacity: iconOpacity, transform: [{ scale }] }]}> 
          <Image source={ICON} style={styles.icon} />
        </Animated.View>

        <Animated.Text style={[styles.word, { opacity: wordOpacity, transform: [{ translateY: wordY }] }]}> 
          BENDO
        </Animated.Text>
        <Animated.Text style={[styles.tag, { opacity: tagOpacity }]}>Savourez, envoyez, recevez.</Animated.Text>
      </View>
      <Animated.Text style={[styles.city, { opacity: tagOpacity }]}>Casablanca</Animated.Text>
    </Animated.View>
  );
}

const SIZE = 120;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.splash, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center' },
  glow: { position: 'absolute', top: -40, width: SIZE + 80, height: SIZE + 80, borderRadius: (SIZE + 80) / 2, backgroundColor: colors.orange },
  iconWrap: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE * 0.26,
    overflow: 'hidden',
    shadowColor: colors.orange,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
  },
  icon: { width: '100%', height: '100%' },
  word: { fontFamily: fonts.extrabold, fontSize: 40, letterSpacing: 10, color: colors.white, marginTop: 28, paddingLeft: 10 },
  tag: { fontFamily: fonts.medium, fontSize: 14, color: colors.saffronSoft, marginTop: 10 },
  city: { position: 'absolute', bottom: 56, fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)' },
});
