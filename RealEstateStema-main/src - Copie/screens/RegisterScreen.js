import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import RolePicker from '../components/RolePicker';
import { useAuth } from '../context/AuthContext';
import { friendlyAuthError } from '../services/authService';
import { colors, spacing } from '../theme';

const MIN_PASSWORD_LENGTH = 6; // Supabase default minimum

export default function RegisterScreen({ navigation }) {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('buyer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function validate() {
    if (!fullName.trim() || !email.trim() || !password) return 'Please fill in every field.';
    if (!email.includes('@')) return 'Please enter a valid email address.';
    if (password.length < MIN_PASSWORD_LENGTH) {
      return `The password must contain at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    return '';
  }

  async function handleRegister() {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { session } = await signUp(fullName, email, password, role);
      if (!session) {
        Alert.alert('Account created', 'Confirm your email address, then log in.');
        navigation.navigate('Login');
      }
    } catch (e) {
      setError(friendlyAuthError(e));
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <FormInput label="Full name" value={fullName} onChangeText={setFullName} placeholder="Jane Smith" />
        <FormInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <FormInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
          secureTextEntry
        />
        <RolePicker value={role} onChange={setRole} />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <PrimaryButton title="Create account" onPress={handleRegister} loading={loading} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  error: { color: colors.error, marginBottom: spacing.md },
});
