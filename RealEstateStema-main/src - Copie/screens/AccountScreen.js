import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { colors, spacing } from '../theme';
import { ROLE_LABELS } from '../utils/format';

// Account tab: who is logged in + log out.
export default function AccountScreen() {
  const { profile, signOut } = useAuth();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await signOut(); // RootNavigator then goes back to the Login screen
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.line}>Name: {profile?.full_name}</Text>
      <Text style={styles.line}>Email: {profile?.email}</Text>
      <Text style={styles.line}>Role: {ROLE_LABELS[profile?.role] ?? profile?.role}</Text>
      <View style={styles.button}>
        <PrimaryButton title="Log out" onPress={handleLogout} loading={loading} variant="outline" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, padding: spacing.md },
  line: { fontSize: 16, color: colors.text, marginBottom: spacing.sm },
  button: { marginTop: spacing.lg },
});
