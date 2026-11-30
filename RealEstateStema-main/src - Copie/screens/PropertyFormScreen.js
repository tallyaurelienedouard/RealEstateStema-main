import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import ChoicePicker from '../components/ChoicePicker';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import ScreenMessage from '../components/ScreenMessage';
import { useAuth } from '../context/AuthContext';
import { createProperty, getAgents, getPropertyById, updateProperty } from '../services/propertyService';
import { colors, spacing } from '../theme';
import { PROPERTY_TYPE_LABELS, STATUS_LABELS } from '../utils/format';
import { isLocked } from '../utils/statusRules';

const LISTING_OPTIONS = [
  { value: 'sale', label: 'For sale' },
  { value: 'rent', label: 'To rent' },
];

const TYPE_OPTIONS = Object.keys(PROPERTY_TYPE_LABELS).map((type) => ({
  value: type,
  label: PROPERTY_TYPE_LABELS[type],
}));

// Add (seller) or edit (seller or agent) a property. R4: some fields locked once under offer.
export default function PropertyFormScreen({ route, navigation }) {
  const propertyId = route.params?.propertyId;
  const isNew = propertyId === undefined;
  const { profile } = useAuth();
  const isSeller = profile.role === 'seller';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [listingType, setListingType] = useState('sale');
  const [propertyType, setPropertyType] = useState(TYPE_OPTIONS[0]?.value ?? 'house');
  const [location, setLocation] = useState('');
  const [agentId, setAgentId] = useState(null);
  const [status, setStatus] = useState('draft');
  const [agents, setAgents] = useState([]);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [attempt, setAttempt] = useState(0); // increased by "Try again" to reload
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getAgents(), isNew ? null : getPropertyById(propertyId)])
      .then(([agentList, property]) => {
        if (cancelled) return;
        setAgents(agentList);
        if (property) {
          setTitle(property.title);
          setDescription(property.description ?? '');
          setPrice(String(property.price));
          setListingType(property.listing_type);
          setPropertyType(property.property_type);
          setLocation(property.location);
          setAgentId(property.agent_id);
          setStatus(property.status);
        }
        setReady(true);
      })
      .catch((e) => {
        if (!cancelled) setLoadError(e.message ?? 'Could not load the form.');
      });
    return () => {
      cancelled = true;
    };
  }, [isNew, propertyId, attempt]);

  function retry() {
    setLoadError(null);
    setAttempt((n) => n + 1);
  }

  const locked = !isNew && isLocked(status);

  function validate() {
    if (!title.trim() || !location.trim() || !price.trim()) return 'Title, price and location are required.';
    const priceNumber = Number(price);
    if (isNaN(priceNumber) || priceNumber <= 0) return 'Enter a price greater than 0, using numbers only.';
    if (isSeller && !agentId) return 'Choose the agent who will manage this property.';
    return '';
  }

  async function handleSave() {
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setSaving(true);

    // locked: only the description is sent
    const values = locked
      ? { description: description.trim() || null }
      : {
          title: title.trim(),
          description: description.trim() || null,
          price: Number(price),
          listing_type: listingType,
          property_type: propertyType,
          location: location.trim(),
        };
    if (isSeller) values.agent_id = agentId; // only the seller chooses the agent

    try {
      if (isNew) {
        await createProperty(profile.id, values);
        Alert.alert('Saved as draft', 'Open it in "My properties" and tap "Publish" when it is ready.');
      } else {
        await updateProperty(propertyId, values);
      }
      navigation.goBack();
    } catch (e) {
      setError(e.message ?? 'The property could not be saved. Please try again.');
      setSaving(false);
    }
  }

  if (loadError) return <ScreenMessage title="Could not open the form" message={loadError} actionTitle="Try again" onAction={retry} />;
  if (!ready) return <ScreenMessage loading message="Loading…" />;

  const agentOptions = agents.map((agent) => ({ value: agent.id, label: agent.full_name }));

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {locked ? (
          <Text style={styles.locked}>
            This listing is {STATUS_LABELS[status] ?? status}: the title, price, types and location are locked.
            You can still change the description.
          </Text>
        ) : null}

        <FormInput label="Title" value={title} onChangeText={setTitle} placeholder="e.g. Bright 2-bed flat in Camden" editable={!locked} />
        <FormInput
          label="Description"
          value={description}
          onChangeText={setDescription}
          placeholder="Rooms, outside space, transport…"
          multiline
        />
        <ChoicePicker label="Listing" options={LISTING_OPTIONS} value={listingType} onChange={setListingType} disabled={locked} />
        <FormInput
          label={listingType === 'rent' ? 'Rent per month (£)' : 'Price (£)'}
          value={price}
          onChangeText={setPrice}
          placeholder="e.g. 485000"
          keyboardType="numeric"
          editable={!locked}
        />
        <ChoicePicker label="Property type" options={TYPE_OPTIONS} value={propertyType} onChange={setPropertyType} disabled={locked} />
        <FormInput label="Location" value={location} onChangeText={setLocation} placeholder="e.g. Clapham, London" editable={!locked} />

        {isSeller ? (
          <ChoicePicker label="Agent managing the property" options={agentOptions} value={agentId} onChange={setAgentId} />
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <PrimaryButton title={isNew ? 'Save as draft' : 'Save changes'} onPress={handleSave} loading={saving} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg },
  locked: {
    color: colors.error,
    backgroundColor: colors.errorLight,
    padding: 12,
    borderRadius: 8,
    marginBottom: spacing.md,
  },
  error: {
    color: colors.error,
    backgroundColor: colors.errorLight,
    padding: 12,
    borderRadius: 8,
    marginBottom: spacing.md,
  },
});
