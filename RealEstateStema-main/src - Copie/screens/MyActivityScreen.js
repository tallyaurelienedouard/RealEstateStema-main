import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import ApplicationItem from '../components/ApplicationItem';
import ChoicePicker from '../components/ChoicePicker';
import EnquiryItem from '../components/EnquiryItem';
import OfferItem from '../components/OfferItem';
import ScreenMessage from '../components/ScreenMessage';
import ViewingItem from '../components/ViewingItem';
import { useAuth } from '../context/AuthContext';
import useFocusLoader from '../hooks/useFocusLoader';
import { cancelViewing, getMyActivity, withdrawApplication, withdrawOffer } from '../services/requestService';
import { colors, spacing } from '../theme';
import { confirmAction } from '../utils/confirm';

const TABS = [
  { value: 'offers', label: 'Offers' },
  { value: 'applications', label: 'Applications' },
  { value: 'enquiries', label: 'Questions' },
  { value: 'viewings', label: 'Viewings' },
];

// Buyer: everything he sent, with its status.
export default function MyActivityScreen() {
  const { profile } = useAuth();
  const [tab, setTab] = useState('offers');
  const loader = useCallback(() => getMyActivity(profile.id), [profile.id]);
  const { data, loading, error, reload } = useFocusLoader(loader);

  if (loading) return <ScreenMessage loading message="Loading..." />;
  if (error) return <ScreenMessage title="Error" message={error} actionTitle="Try again" onAction={reload} />;

  async function run(action) {
    try {
      await action();
      reload();
    } catch (e) {
      Alert.alert('Not possible', e.message);
    }
  }

  const list = data[tab];

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ChoicePicker options={TABS} value={tab} onChange={setTab} />
      {list.length === 0 ? <Text style={styles.empty}>Nothing yet.</Text> : null}

      {tab === 'offers' &&
        list.map((offer) => (
          <OfferItem
            key={offer.id}
            offer={offer}
            title={offer.property ? offer.property.title : 'Listing closed'}
            onWithdraw={() => confirmAction('Withdraw this offer?', 'Withdraw', () => run(() => withdrawOffer(offer.id)))}
          />
        ))}

      {tab === 'applications' &&
        list.map((application) => (
          <ApplicationItem
            key={application.id}
            application={application}
            title={application.property ? application.property.title : 'Listing closed'}
            onWithdraw={() =>
              confirmAction('Withdraw this application?', 'Withdraw', () => run(() => withdrawApplication(application.id)))
            }
          />
        ))}

      {tab === 'enquiries' &&
        list.map((enquiry) => (
          <EnquiryItem
            key={enquiry.id}
            enquiry={enquiry}
            title={enquiry.property ? enquiry.property.title : 'Listing closed'}
          />
        ))}

      {tab === 'viewings' &&
        list.map((viewing) => (
          <ViewingItem
            key={viewing.id}
            viewing={viewing}
            title={viewing.property ? viewing.property.title : 'Listing closed'}
            onCancel={() => confirmAction('Cancel this viewing?', 'Cancel viewing', () => run(() => cancelViewing(viewing.id)))}
          />
        ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md },
  empty: { color: colors.muted, textAlign: 'center', marginTop: spacing.lg },
});
