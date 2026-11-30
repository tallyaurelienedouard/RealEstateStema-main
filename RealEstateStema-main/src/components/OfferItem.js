import { StyleSheet, Text, View } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { colors, spacing } from '../theme';
import { formatDateTime, formatPrice, REQUEST_STATUS_LABELS } from '../utils/format';

// One offer. A button is shown only if the offer is pending and the function is given.
export default function OfferItem({ offer, title, onAccept, onReject, onWithdraw }) {
  const pending = offer.status === 'pending';
  return (
    <View style={styles.box}>
      <Text style={styles.title}>{title}</Text>
      <Text>Amount: {formatPrice(offer.amount, 'sale')}</Text>
      <Text style={styles.date}>Sent on {formatDateTime(offer.created_at)}</Text>
      <Text style={styles.status}>{REQUEST_STATUS_LABELS[offer.status]}</Text>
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
