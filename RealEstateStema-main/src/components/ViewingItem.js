import { StyleSheet, Text, View } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { colors, spacing } from '../theme';
import { formatDateTime, REQUEST_STATUS_LABELS } from '../utils/format';

// One viewing request (bonus).
export default function ViewingItem({ viewing, title, onConfirm, onDecline, onCancel }) {
  const requested = viewing.status === 'requested';
  const canCancel = viewing.status === 'requested' || viewing.status === 'confirmed';
  return (
    <View style={styles.box}>
      <Text style={styles.title}>{title}</Text>
      <Text>Date: {formatDateTime(viewing.requested_at)}</Text>
      <Text style={styles.status}>{REQUEST_STATUS_LABELS[viewing.status]}</Text>
      <View style={styles.buttons}>
        {requested && onConfirm ? <PrimaryButton title="Confirm" onPress={onConfirm} /> : null}
        {requested && onDecline ? <PrimaryButton title="Decline" onPress={onDecline} variant="outline" /> : null}
        {canCancel && onCancel ? <PrimaryButton title="Cancel" onPress={onCancel} variant="outline" /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.sm, marginBottom: spacing.sm },
  title: { fontWeight: 'bold', marginBottom: spacing.xs },
  status: { fontWeight: 'bold', color: colors.primary, marginTop: spacing.xs },
  buttons: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
