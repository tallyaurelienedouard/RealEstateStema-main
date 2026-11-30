import { Pressable, StyleSheet, Text, View } from 'react-native';
import ChoicePicker from './ChoicePicker';
import FormInput from './FormInput';
import { colors, spacing } from '../theme';
import { EMPTY_FILTERS } from '../utils/filters';
import { PROPERTY_TYPE_LABELS } from '../utils/format';

const LISTING_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'sale', label: 'For sale' },
  { value: 'rent', label: 'To rent' },
];

const TYPE_OPTIONS = [
  { value: 'all', label: 'Any type' },
  ...Object.keys(PROPERTY_TYPE_LABELS).map((type) => ({ value: type, label: PROPERTY_TYPE_LABELS[type] })),
];

// Buyer search filters.
export default function FilterBar({ filters, onChange }) {
  function update(name, value) {
    onChange({ ...filters, [name]: value });
  }

  return (
    <View style={styles.box}>
      <ChoicePicker
        options={LISTING_OPTIONS}
        value={filters.listingType}
        onChange={(value) => update('listingType', value)}
      />
      <View style={styles.row}>
        <View style={styles.half}>
          <FormInput
            label="Min price (£)"
            value={filters.minPrice}
            onChangeText={(text) => update('minPrice', text)}
            placeholder="0"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.half}>
          <FormInput
            label="Max price (£)"
            value={filters.maxPrice}
            onChangeText={(text) => update('maxPrice', text)}
            placeholder="No limit"
            keyboardType="numeric"
          />
        </View>
      </View>
      <Text style={styles.hint}>Rent prices are per month.</Text>
      <FormInput
        label="Location"
        value={filters.location}
        onChangeText={(text) => update('location', text)}
        placeholder="e.g. Camden"
        autoCorrect={false}
      />
      <ChoicePicker
        label="Property type"
        options={TYPE_OPTIONS}
        value={filters.propertyType}
        onChange={(value) => update('propertyType', value)}
      />
      <Pressable onPress={() => onChange(EMPTY_FILTERS)}>
        <Text style={styles.clear}>Clear all filters</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  row: { flexDirection: 'row' },
  half: { flex: 1, marginRight: spacing.sm },
  hint: { fontSize: 12, color: colors.muted, marginBottom: spacing.sm },
  clear: { color: colors.primary, fontWeight: '600', textAlign: 'center' },
});
