import { StyleSheet, Text } from 'react-native';
import { colors } from '../theme';
import { STATUS_LABELS } from '../utils/format';

const STATUS_COLORS = {
  draft: colors.muted,
  active: colors.success,
  under_offer: colors.warning,
  sold: colors.primary,
  rented: colors.primary,
};

// Status with a coloured dot, e.g. "● Active".
export default function StatusBadge({ status }) {
  return (
    <Text style={styles.text}>
      <Text style={{ color: STATUS_COLORS[status] ?? colors.muted }}>● </Text>
      {STATUS_LABELS[status] ?? status}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 13, color: colors.muted },
});
