import { useState } from 'react';
import { KeyboardAvoidingView, Modal, StyleSheet, Text, TextInput, View } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { colors, spacing } from '../theme';

// Pop-up with a text field: to ask a question (buyer) or to reply (agent / seller).
export default function EnquiryModal({ visible, title, onSend, onClose }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  async function handleSend() {
    if (text.trim() === '') {
      setError('Please write a message.');
      return;
    }
    try {
      await onSend(text.trim());
      setText('');
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView style={styles.background} behavior="padding">
        <View style={styles.box}>
          <Text style={styles.title}>{title}</Text>
          <TextInput style={styles.input} value={text} onChangeText={setText} multiline />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.buttons}>
            <PrimaryButton title="Send" onPress={handleSend} />
            <PrimaryButton title="Cancel" onPress={onClose} variant="outline" />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  box: { backgroundColor: colors.background, padding: spacing.md },
  title: { fontSize: 16, fontWeight: 'bold', marginBottom: spacing.sm },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, height: 100, padding: 10, textAlignVertical: 'top' },
  error: { color: colors.error, marginTop: spacing.xs },
  buttons: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
});
