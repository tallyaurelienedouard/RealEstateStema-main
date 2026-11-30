import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { colors, spacing } from '../theme';

// Full-screen loading / error message.
export default function ScreenMessage({ loading = false, title, message, actionTitle, onAction }) {
  return (
    <View style={styles.container}>
      {loading && <ActivityIndicator color={colors.primary} />}
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionTitle && onAction ? (
        <View style={styles.action}>
          <PrimaryButton title={actionTitle} onPress={onAction} variant="outline" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  title: { fontSize: 16, fontWeight: 'bold', color: colors.text, textAlign: 'center' },
  message: { fontSize: 14, color: colors.muted, textAlign: 'center', marginTop: spacing.sm },
  action: { marginTop: spacing.md, alignSelf: 'stretch' },
});
