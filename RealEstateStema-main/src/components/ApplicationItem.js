import { StyleSheet, Text, View } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { colors, spacing } from '../theme';
import { formatDateTime, REQUEST_STATUS_LABELS } from '../utils/format';

// One rental application (same idea as OfferItem).
export default function ApplicationItem({ application, title, onAccept, onReject, onWithdraw }) {
  const pending = application.status === 'pending';
  return (
    <View style={styles.box}>
      <Text style={styles.title}>{title}</Text>
      <Text>Move-in date: {application.move_in_date}</Text>
      {application.notes ? <Text>Notes: {application.notes}</Text> : null}
      <Text style={styles.date}>Sent on {formatDateTime(application.created_at)}</Text>
      <Text style={styles.status}>{REQUEST_STATUS_LABELS[application.status]}</Text>
      <View style={styles.buttons}>
        {pending && onAccept ? <PrimaryButton title="Accept" onPress={onAccept} /> : null}
        {pending && onReject ? <PrimaryButton title="Reject" onPress={onReject} variant="outline" /> : null}
        {pending && onWithdraw ? <PrimaryButton title="Withdraw" onPress={onWithdraw} variant="outline" /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.sm, marginBottom: spacing.sm },
  title: { fontWeight: 'bold', marginBottom: spacing.xs },
  date: { color: colors.muted },
  status: { fontWeight: 'bold', color: colors.primary, marginTop: spacing.xs },
  buttons: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
