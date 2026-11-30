import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme';

const OPTIONS = [
  { value: 'buyer', label: 'Buyer / Tenant' },
  { value: 'seller', label: 'Seller / Landlord' },
];

// Buyer or seller choice at sign-up (agents are created by the agency).
export default function RolePicker({ value, onChange }) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>I am a:</Text>
      {OPTIONS.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable key={option.value} onPress={() => onChange(option.value)} style={styles.option}>
            <Text style={styles.optionText}>
              {selected ? '◉' : '○'} {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.md },
  label: { fontSize: 14, color: colors.text, marginBottom: spacing.xs },
  option: { paddingVertical: spacing.xs },
  optionText: { fontSize: 16, color: colors.text },
});
