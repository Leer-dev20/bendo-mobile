import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuth } from '@/context/auth';
import { colors, fonts } from '@/constants/brand';

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      if (mode === 'login') await login(email.trim(), password);
      else await register(name.trim(), email.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Connexion impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.brand}>Bendo</Text>
          <Text style={styles.title}>{mode === 'login' ? 'Content de te revoir' : 'Bienvenue chez Bendo'}</Text>
          <Text style={styles.subtitle}>Connecte-toi pour commander et suivre tes livraisons.</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.segment}>
            {(['login', 'register'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => { setMode(m); setError(null); }}
                style={[styles.segmentBtn, mode === m && styles.segmentBtnActive]}
              >
                <Text style={[styles.segmentText, mode === m && styles.segmentTextActive]}>
                  {m === 'login' ? 'Connexion' : 'Inscription'}
                </Text>
              </Pressable>
            ))}
          </View>

          {mode === 'register' && (
            <View style={styles.field}>
              <Text style={styles.label}>Nom complet</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Aïssatou Diop"
                placeholderTextColor={colors.muted}
                accessibilityLabel="Nom complet"
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="ton@email.com"
              placeholderTextColor={colors.muted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel="Email"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Mot de passe</Text>
            <View>
              <TextInput
                style={[styles.input, { paddingRight: 64 }]}
                value={password}
                onChangeText={setPassword}
                placeholder="Ton mot de passe"
                placeholderTextColor={colors.muted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                accessibilityLabel="Mot de passe"
              />
              <Pressable onPress={() => setShowPassword((v) => !v)} style={styles.eye} accessibilityLabel="Afficher le mot de passe">
                <Text style={styles.eyeText}>{showPassword ? 'Cacher' : 'Voir'}</Text>
              </Pressable>
            </View>
          </View>

          {error && <Text style={styles.error}>{error}</Text>}

          <Pressable onPress={submit} disabled={busy} style={[styles.cta, busy && { opacity: 0.7 }]}>
            {busy ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.ctaText}>{mode === 'login' ? 'Se connecter' : 'Créer mon compte'}</Text>
            )}
          </Pressable>
        </View>

        <Text style={styles.legal}>
          En continuant, tu acceptes les conditions d'utilisation et la politique de confidentialité de Bendo.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  hero: {
    backgroundColor: colors.saffronSoft,
    paddingTop: 70,
    paddingHorizontal: 24,
    paddingBottom: 70,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  brand: { fontFamily: fonts.extrabold, fontSize: 26, color: colors.brown },
  title: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 32, color: colors.brown, marginTop: 24 },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, color: colors.brown, marginTop: 6, maxWidth: 280 },
  card: {
    marginTop: -44,
    marginHorizontal: 20,
    backgroundColor: colors.white,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
  },
  segment: { flexDirection: 'row', backgroundColor: '#F3EADB', borderRadius: 999, padding: 4, marginBottom: 16 },
  segmentBtn: { flex: 1, height: 44, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  segmentBtnActive: { backgroundColor: colors.brown },
  segmentText: { fontFamily: fonts.bold, fontSize: 13, color: colors.brown },
  segmentTextActive: { color: colors.cream },
  field: { marginBottom: 12 },
  label: { fontFamily: fonts.semibold, fontSize: 12, color: colors.brown, marginBottom: 4 },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.brown,
    backgroundColor: colors.white,
  },
  eye: { position: 'absolute', right: 4, top: 2, height: 44, paddingHorizontal: 12, justifyContent: 'center' },
  eyeText: { fontFamily: fonts.bold, fontSize: 12, color: colors.muted },
  error: { fontFamily: fonts.medium, fontSize: 13, color: colors.danger, marginBottom: 10 },
  cta: {
    height: 56,
    borderRadius: 999,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  ctaText: { fontFamily: fonts.bold, fontSize: 15, color: colors.white },
  legal: {
    fontFamily: fonts.regular,
    fontSize: 11,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 20,
    marginHorizontal: 32,
  },
});