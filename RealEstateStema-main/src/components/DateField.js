import FormInput from './FormInput';

// Text field for a date typed as "YYYY-MM-DD" (or a time "HH:MM").
// No date-picker library: the format is shown as a placeholder
// and the value is checked by src/utils/dates.js before sending.
// Props: label, value, onChangeText, mode ('date' | 'time')
export default function DateField({ label, value, onChangeText, mode = 'date' }) {
  const isTime = mode === 'time';
  return (
    <FormInput
      label={label}
      value={value}
      onChangeText={onChangeText}
      placeholder={isTime ? 'HH:MM (e.g. 14:30)' : 'YYYY-MM-DD (e.g. 2026-12-15)'}
      keyboardType="numbers-and-punctuation"
      maxLength={isTime ? 5 : 10}
      autoCorrect={false}
    />
  );
}
