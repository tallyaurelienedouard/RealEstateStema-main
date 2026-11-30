import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { makeOffer } from '../services/requestService';
import { colors, spacing } from '../theme';
import { formatPrice } from '../utils/format';

// Buyer: make an offer on a property for sale.
export default function OfferFormScreen({ route, navigation }) {
  const { propertyId, title, price } = route.params;
  const { profile } = useAuth();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  async function handleSend() {
    const value = Number(amount);
    if (amount === '' || isNaN(value) || value <= 0) {
      setError('Please enter an amount greater than 0.');
      return;
    }
    try {
      await makeOffer(profile.id, propertyId, value);
      Alert.alert('Offer sent', 'You can follow it in "My activity".');
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.note}>Asking price: {formatPrice(price, 'sale')}</Text>
      <FormInput label="Your offer (£)" value={amount} onChangeText={setAmount} keyboardType="numeric" />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title="Send my offer" onPress={handleSend} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md },
  title: { fontSize: 18, fontWeight: 'bold' },
  note: { color: colors.muted, marginBottom: spacing.md },
  error: { color: colors.error, marginBottom: spacing.md },
});
