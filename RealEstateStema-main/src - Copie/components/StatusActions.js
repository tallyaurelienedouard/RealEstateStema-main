import { StyleSheet, Text, View } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { colors, spacing } from '../theme';
import { actionLabel, getNextStatuses } from '../utils/statusRules';

// One button per allowed status change.
export default function StatusActions({ status, listingType, onChangeStatus, busy = false }) {
  const nextStatuses = getNextStatuses(status, listingType);

  if (nextStatuses.length === 0) {
    return <Text style={styles.note}>Final status: this listing can no longer change.</Text>;
  }

  return (
    <View>
      {nextStatuses.map((next) => (
        <View key={next} style={styles.button}>
          <PrimaryButton
            title={actionLabel(status, next)}
            onPress={() => onChangeStatus(next)}
            disabled={busy}
            variant="outline"
          />
        </View>
      ))}
      {status === 'active' ? (
        <Text style={styles.note}>The listing goes under offer when an offer or application is accepted.</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { marginBottom: spacing.sm },
  note: { fontSize: 13, color: colors.muted, marginBottom: spacing.sm },
});
