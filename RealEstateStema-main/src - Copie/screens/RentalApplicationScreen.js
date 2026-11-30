import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { applyToRent } from '../services/requestService';
import { colors, spacing } from '../theme';
import { isValidDate, todayText } from '../utils/dates';
import { formatPrice } from '../utils/format';

// Buyer: apply to rent a property.
export default function RentalApplicationScreen({ route, navigation }) {
  const { propertyId, title, price } = route.params;
  const { profile } = useAuth();
  const [moveInDate, setMoveInDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  async function handleSend() {
    if (!isValidDate(moveInDate)) {
      setError('Please write the date like this: 2026-12-15');
      return;
    }
    // two "YYYY-MM-DD" texts can be compared like dates
    if (moveInDate < todayText()) {
      setError('The move-in date cannot be in the past.');
      return;
    }
    try {
      await applyToRent(profile.id, propertyId, moveInDate, notes);
      Alert.alert('Application sent', 'You can follow it in "My activity".');
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.note}>Rent: {formatPrice(price, 'rent')}</Text>
      <FormInput label="Move-in date" value={moveInDate} onChangeText={setMoveInDate} placeholder="2026-12-15" />
      <FormInput label="About you (optional)" value={notes} onChangeText={setNotes} placeholder="Student, non-smoker..." />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title="Send my application" onPress={handleSend} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md },
  title: { fontSize: 18, fontWeight: 'bold' },
  note: { color: colors.muted, marginBottom: spacing.md },
  error: { color: colors.error, marginBottom: spacing.md },
});
