import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import EnquiryModal from '../components/EnquiryModal';
import ImageCarousel from '../components/ImageCarousel';
import PrimaryButton from '../components/PrimaryButton';
import ScreenMessage from '../components/ScreenMessage';
import StatusActions from '../components/StatusActions';
import StatusBadge from '../components/StatusBadge';
import StatusHistoryList from '../components/StatusHistoryList';
import { useAuth } from '../context/AuthContext';
import useFocusLoader from '../hooks/useFocusLoader';
import { getEuroRate } from '../services/currencyService';
import { addFavourite, isFavourite, removeFavourite } from '../services/favouriteService';
import { changeStatus, deleteProperty, getPropertyById, getStatusHistory } from '../services/propertyService';
import { sendEnquiry } from '../services/requestService';
import { colors, spacing } from '../theme';
import { formatEuro, formatPrice, PROPERTY_TYPE_LABELS } from '../utils/format';

// Details of a property, with the actions of each role.
export default function PropertyDetailsScreen({ route, navigation }) {
  const { propertyId } = route.params;
  const { profile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [askVisible, setAskVisible] = useState(false);

  const loader = useCallback(async () => {
    const property = await getPropertyById(propertyId);
    const canManage = property.seller_id === profile.id || property.agent_id === profile.id;
    const history = canManage ? await getStatusHistory(propertyId) : [];
    const favourite = profile.role === 'buyer' ? await isFavourite(profile.id, propertyId) : false;
    const euroRate = await getEuroRate();
    return { property, history, favourite, euroRate };
  }, [propertyId, profile.id, profile.role]);
  const { data, loading, error, reload } = useFocusLoader(loader);

  const title = data?.property?.title;
  useEffect(() => {
    if (title) navigation.setOptions({ title });
  }, [title, navigation]);

  if (loading) return <ScreenMessage loading message="Loading…" />;
  if (error) return <ScreenMessage title="Property not available" message={error} actionTitle="Try again" onAction={reload} />;
  if (!data?.property) return <ScreenMessage loading message="Loading…" />;

  const { property, history, favourite, euroRate } = data;
  const isSeller = property.seller_id === profile.id;
  const isAgent = property.agent_id === profile.id;
  const canManage = isSeller || isAgent;
  const canDelete = isSeller && (property.status === 'draft' || property.status === 'active');
  const isSale = property.listing_type === 'sale';
  const params = { propertyId: property.id, title: property.title, price: property.price };

  // Runs an action, then reloads (or shows the database error)
  async function run(action) {
    setBusy(true);
    try {
      await action();
      reload();
    } catch (e) {
      Alert.alert('Not possible', e.message ?? 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function toggleFavourite() {
    run(() => (favourite ? removeFavourite(profile.id, property.id) : addFavourite(profile.id, property.id)));
  }

  async function handleAsk(message) {
    await sendEnquiry(profile.id, property.id, message);
    setAskVisible(false);
    Alert.alert('Question sent', 'The reply will appear in "My activity".');
  }

  // Bonus "E-mail sent": opens the phone's mail app with the e-mail already written
  function emailAgent() {
    const subject = 'Question about ' + property.title;
    const body = 'Hello ' + property.agent.full_name + ',\n\nI am interested in "' + property.title + '".\n\n' + profile.full_name;
    const url = 'mailto:' + property.agent.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    Linking.openURL(url).catch(() => Alert.alert('No mail app', 'Please set up a mail account on this phone.'));
  }

  function confirmDelete() {
    Alert.alert('Delete this listing?', `"${property.title}" will be deleted for good.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteProperty(property.id);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Not possible', e.message);
          }
        },
      },
    ]);
  }

  return (
    <ScrollView style={styles.screen}>
      <ImageCarousel images={property.property_images} />

      <View style={styles.content}>
        <Text style={styles.title}>{property.title}</Text>
        <Text style={styles.line}>Price: {formatPrice(property.price, property.listing_type)}</Text>
        {euroRate ? <Text style={styles.note}>{formatEuro(property.price, euroRate)} (live rate)</Text> : null}
        <Text style={styles.line}>Location: {property.location}</Text>
        <Text style={styles.line}>Type: {PROPERTY_TYPE_LABELS[property.property_type]}</Text>
        <Text style={styles.line}>{property.listing_type === 'rent' ? 'To rent' : 'For sale'}</Text>
        <StatusBadge status={property.status} />

        {/* ----- Buyer ----- */}
        {profile.role === 'buyer' ? (
          <View style={styles.action}>
            <PrimaryButton
              title={favourite ? '♥ Saved in favourites' : '♡ Save to favourites'}
              onPress={toggleFavourite}
              loading={busy}
              variant={favourite ? 'primary' : 'outline'}
            />
            {/* R3: offers and applications only on an active listing */}
            {property.status === 'active' && isSale ? (
              <PrimaryButton title="Make an offer" onPress={() => navigation.navigate('OfferForm', params)} />
            ) : null}
            {property.status === 'active' && !isSale ? (
              <PrimaryButton title="Apply to rent" onPress={() => navigation.navigate('RentalApplication', params)} />
            ) : null}
            {property.status !== 'active' ? <Text style={styles.note}>This listing is under offer.</Text> : null}
            <PrimaryButton title="Ask a question" onPress={() => setAskVisible(true)} variant="outline" />
            {property.agent ? (
              <PrimaryButton title="Email the agent" onPress={emailAgent} variant="outline" />
            ) : null}
            <PrimaryButton title="Request a viewing" onPress={() => navigation.navigate('ViewingForm', params)} variant="outline" />
            <EnquiryModal
              visible={askVisible}
              title="Your question"
              onSend={handleAsk}
              onClose={() => setAskVisible(false)}
            />
          </View>
        ) : null}

        <Text style={styles.section}>Description</Text>
        <Text style={styles.line}>{property.description || 'No description yet.'}</Text>

        <Text style={styles.section}>Contact</Text>
        <Text style={styles.line}>Agent: {property.agent?.full_name ?? '—'}</Text>
        {property.agent?.email ? <Text style={styles.line}>Email: {property.agent.email}</Text> : null}
        <Text style={styles.line}>Seller: {property.seller?.full_name ?? '—'}</Text>

        {/* ----- Seller or agent of this property ----- */}
        {canManage ? (
          <View style={styles.manage}>
            <Text style={styles.section}>Manage this listing</Text>
            <Text style={styles.note}>You are the {isSeller ? 'seller' : 'agent'} of this property.</Text>

            <View style={styles.action}>
              <PrimaryButton
                title="Offers and requests"
                onPress={() => navigation.navigate('PropertyOffers', { propertyId: property.id, listingType: property.listing_type })}
              />
            </View>

            <StatusActions
              status={property.status}
              listingType={property.listing_type}
              onChangeStatus={(next) => run(() => changeStatus(property.id, next))}
              busy={busy}
            />

            <View style={styles.action}>
              <PrimaryButton
                title="Edit details"
                onPress={() => navigation.navigate('PropertyForm', { propertyId: property.id })}
                disabled={busy}
                variant="outline"
              />
            </View>

            {canDelete ? (
              <Pressable onPress={confirmDelete} disabled={busy}>
                <Text style={styles.delete}>Delete this listing</Text>
              </Pressable>
            ) : null}

            <Text style={styles.section}>Status history</Text>
            <StatusHistoryList history={history} />
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.lg },
  title: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: spacing.sm },
  section: { fontSize: 16, fontWeight: 'bold', color: colors.text, marginTop: spacing.lg, marginBottom: spacing.xs },
  line: { fontSize: 15, color: colors.text, marginBottom: spacing.xs },
  note: { fontSize: 13, color: colors.muted, marginBottom: spacing.sm },
  action: { marginTop: spacing.md, marginBottom: spacing.sm, gap: spacing.sm },
  manage: { marginTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
  delete: { color: colors.error, fontWeight: '700', textAlign: 'center', paddingVertical: spacing.sm },
});
