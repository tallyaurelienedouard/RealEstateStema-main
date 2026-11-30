import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { requestViewing } from '../services/requestService';
import { colors, spacing } from '../theme';
import { isValidDate, isValidTime, toDate } from '../utils/dates';

// Buyer: ask to visit a property (bonus "Scheduling of viewings").
export default function ViewingFormScreen({ route, navigation }) {
  const { propertyId, title } = route.params;
  const { profile } = useAuth();
  const [day, setDay] = useState('');
  const [time, setTime] = useState('');
  const [error, setError] = useState('');

  async function handleSend() {
    if (!isValidDate(day) || !isValidTime(time)) {
      setError('Please write the date like 2026-12-15 and the time like 14:30');
      return;
    }
    const date = toDate(day, time);
    if (date < new Date()) {
      setError('The viewing must be in the future.');
      return;
    }
    try {
      await requestViewing(profile.id, propertyId, date);
      Alert.alert('Viewing requested', 'The agent will confirm it.');
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.note}>When would you like to visit?</Text>
      <FormInput label="Day" value={day} onChangeText={setDay} placeholder="2026-12-15" />
      <FormInput label="Time" value={time} onChangeText={setTime} placeholder="14:30" />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title="Request this viewing" onPress={handleSend} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md },
  title: { fontSize: 18, fontWeight: 'bold' },
  note: { color: colors.muted, marginBottom: spacing.md },
  error: { color: colors.error, marginBottom: spacing.md },
});
