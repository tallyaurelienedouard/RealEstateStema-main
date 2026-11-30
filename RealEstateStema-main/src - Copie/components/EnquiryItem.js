import { StyleSheet, Text, View } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { colors, spacing } from '../theme';
import { formatDateTime, REQUEST_STATUS_LABELS } from '../utils/format';

// One question of a buyer, with the reply if there is one.
export default function EnquiryItem({ enquiry, title, onReply }) {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>{title}</Text>
      <Text>“{enquiry.message}”</Text>
      <Text style={styles.date}>Sent on {formatDateTime(enquiry.created_at)}</Text>
      {enquiry.reply ? <Text style={styles.reply}>Reply: {enquiry.reply}</Text> : null}
      <Text style={styles.status}>{REQUEST_STATUS_LABELS[enquiry.status]}</Text>
      {enquiry.status === 'open' && onReply ? (
        <View style={styles.buttons}>
          <PrimaryButton title="Reply" onPress={onReply} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.sm, marginBottom: spacing.sm },
  title: { fontWeight: 'bold', marginBottom: spacing.xs },
  date: { color: colors.muted },
  reply: { marginTop: spacing.xs },
  status: { fontWeight: 'bold', color: colors.primary, marginTop: spacing.xs },
  buttons: { flexDirection: 'row', marginTop: spacing.sm },
});
