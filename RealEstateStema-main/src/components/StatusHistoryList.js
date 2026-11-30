import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme';
import { STATUS_LABELS } from '../utils/format';

// Status history of a property.
export default function StatusHistoryList({ history }) {
  if (history.length === 0) {
    return <Text style={styles.empty}>No status change yet.</Text>;
  }

  return (
    <View>
      {history.map((line) => (
        <View key={line.id} style={styles.line}>
          <Text style={styles.date}>
            {line.changed_at.slice(0, 10)} {line.changed_at.slice(11, 16)}
          </Text>
          <Text style={styles.change}>
            {line.old_status ? `${STATUS_LABELS[line.old_status] ?? line.old_status} → ` : 'Created as '}
            {STATUS_LABELS[line.new_status] ?? line.new_status}
          </Text>
          {line.author?.full_name ? <Text style={styles.author}>by {line.author.full_name}</Text> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { color: colors.muted },
  line: { borderLeftWidth: 2, borderLeftColor: colors.primary, paddingLeft: spacing.sm, marginBottom: spacing.sm },
  date: { fontSize: 12, color: colors.muted },
  change: { fontSize: 15, color: colors.text, fontWeight: '600' },
  author: { fontSize: 13, color: colors.muted },
});
