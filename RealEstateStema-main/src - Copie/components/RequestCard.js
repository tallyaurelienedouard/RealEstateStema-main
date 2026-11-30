import { StyleSheet, Text, View } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { colors, spacing } from '../theme';
import { REQUEST_STATUS_LABELS } from '../utils/format';

// Colour of the status text: green when accepted / confirmed, red when refused
function statusColor(status) {
  if (status === 'accepted' || status === 'confirmed' || status === 'answered') return colors.success;
  if (status === 'rejected' || status === 'declined') return colors.error;
  return colors.muted;
}

// Box used by every request (offer, application, enquiry, viewing).
// Props: title, lines (array of texts), status, actions [{ title, onPress, variant }], busy
export default function RequestCard({ title, lines = [], status, actions = [], busy = false }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {lines.map((line, index) => (
        <Text key={index} style={styles.line}>
          {line}
        </Text>
      ))}
      {status ? (
        <Text style={[styles.status, { color: statusColor(status) }]}>
          {REQUEST_STATUS_LABELS[status] ?? status}
        </Text>
      ) : null}

      {actions.length > 0 ? (
        <View style={styles.actions}>
          {actions.map((action) => (
            <View key={action.title} style={styles.action}>
              <PrimaryButton
                title={action.title}
                onPress={action.onPress}
                disabled={busy}
                variant={action.variant ?? 'outline'}
              />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.sm, marginBottom: spacing.sm },
  title: { fontSize: 15, fontWeight: 'bold', color: colors.text, marginBottom: spacing.xs },
  line: { fontSize: 14, color: colors.text, marginBottom: 2 },
  status: { fontSize: 13, fontWeight: '700', marginTop: spacing.xs },
  actions: { flexDirection: 'row', marginTop: spacing.sm },
  action: { flex: 1, marginRight: spacing.xs },
});
