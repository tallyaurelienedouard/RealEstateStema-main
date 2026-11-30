import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ChoicePicker from '../components/ChoicePicker';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { friendlyAuthError } from '../services/authService';
import { colors, spacing } from '../theme';

// Login: user type + email + password.
const ROLE_OPTIONS = [
  { value: 'buyer', label: 'Buyer' },
  { value: 'seller', label: 'Seller' },
  { value: 'agent', label: 'Agent' },
];

export default function LoginScreen({ navigation }) {
  const { signIn, roleError } = useAuth();
  const [role, setRole] = useState('buyer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      setError('Please enter your email and your password.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await signIn(email, password, role);
    } catch (e) {
      setError(friendlyAuthError(e));
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Ionicons name="home-outline" size={48} color={colors.primary} style={styles.logo} />
          <Text style={styles.heading}>City Estate</Text>
          <Text style={styles.tagline}>Buy, rent or sell in London</Text>
          <ChoicePicker label="Log in as" options={ROLE_OPTIONS} value={role} onChange={setRole} />
          <FormInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
          />
          <FormInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
            autoComplete="password"
          />

          {error || roleError ? <Text style={styles.error}>{error || roleError}</Text> : null}

          <PrimaryButton title="Log in" onPress={handleLogin} loading={loading} />

          <Pressable onPress={() => navigation.navigate('Register')} style={styles.link}>
            <Text style={styles.linkText}>No account yet? Create one</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  logo: { alignSelf: 'center', marginBottom: spacing.sm },
  heading: { fontSize: 28, fontWeight: 'bold', color: colors.primary, textAlign: 'center' },
  tagline: { fontSize: 14, color: colors.muted, textAlign: 'center', marginBottom: spacing.lg },
  error: { color: colors.error, marginBottom: spacing.md },
  link: { marginTop: spacing.lg, alignItems: 'center' },
  linkText: { color: colors.primary, fontSize: 15 },
});
