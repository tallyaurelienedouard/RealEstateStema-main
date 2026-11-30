import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme';

// One number of the Statistics screen.
export default function StatCard({ label, value }) {
  return (
    <View style={styles.card}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.sm, margin: spacing.xs, alignItems: 'center' },
  value: { fontSize: 20, fontWeight: 'bold', color: colors.primary },
  label: { color: colors.muted, marginTop: spacing.xs },
});
