import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import ApplicationItem from '../components/ApplicationItem';
import EnquiryItem from '../components/EnquiryItem';
import EnquiryModal from '../components/EnquiryModal';
import OfferItem from '../components/OfferItem';
import ScreenMessage from '../components/ScreenMessage';
import ViewingItem from '../components/ViewingItem';
import useFocusLoader from '../hooks/useFocusLoader';
import {
  acceptApplication,
  acceptOffer,
  answerViewing,
  getRequestsForProperty,
  rejectApplication,
  rejectOffer,
  replyToEnquiry,
} from '../services/requestService';
import { colors, spacing } from '../theme';
import { confirmAction } from '../utils/confirm';

// Seller and agent: all the requests received on one property.
export default function PropertyOffersScreen({ route }) {
  const { propertyId, listingType } = route.params;
  const [replyTo, setReplyTo] = useState(null); // the enquiry being answered
  const loader = useCallback(() => getRequestsForProperty(propertyId), [propertyId]);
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

  async function sendReply(text) {
    await replyToEnquiry(replyTo.id, text);
    setReplyTo(null);
    reload();
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {listingType === 'sale' ? (
        <Text style={styles.section}>Offers ({data.offers.length})</Text>
      ) : (
        <Text style={styles.section}>Rental applications ({data.applications.length})</Text>
      )}
      <Text style={styles.note}>Accepting one rejects the other pending ones and puts the listing under offer.</Text>

      {listingType === 'sale' &&
        data.offers.map((offer) => (
          <OfferItem
            key={offer.id}
            offer={offer}
            title={'Offer from ' + offer.buyer.full_name}
            onAccept={() => confirmAction('Accept this offer?', 'Accept', () => run(() => acceptOffer(offer.id)))}
            onReject={() => confirmAction('Reject this offer?', 'Reject', () => run(() => rejectOffer(offer.id)))}
          />
        ))}

      {listingType === 'rent' &&
        data.applications.map((application) => (
          <ApplicationItem
            key={application.id}
            application={application}
            title={'Application from ' + application.buyer.full_name}
            onAccept={() =>
              confirmAction('Accept this application?', 'Accept', () => run(() => acceptApplication(application.id)))
            }
            onReject={() =>
              confirmAction('Reject this application?', 'Reject', () => run(() => rejectApplication(application.id)))
            }
          />
        ))}

      <Text style={styles.section}>Questions ({data.enquiries.length})</Text>
      {data.enquiries.map((enquiry) => (
        <EnquiryItem
          key={enquiry.id}
          enquiry={enquiry}
          title={'Question from ' + enquiry.buyer.full_name}
          onReply={() => setReplyTo(enquiry)}
        />
      ))}

      <Text style={styles.section}>Viewings ({data.viewings.length})</Text>
      {data.viewings.map((viewing) => (
        <ViewingItem
          key={viewing.id}
          viewing={viewing}
          title={'Viewing for ' + viewing.buyer.full_name}
          onConfirm={() => run(() => answerViewing(viewing.id, 'confirmed'))}
          onDecline={() => run(() => answerViewing(viewing.id, 'declined'))}
        />
      ))}

      <EnquiryModal
        visible={replyTo !== null}
        title="Your reply"
        onSend={sendReply}
        onClose={() => setReplyTo(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md },
  section: { fontSize: 16, fontWeight: 'bold', marginTop: spacing.md, marginBottom: spacing.xs },
  note: { color: colors.muted, marginBottom: spacing.sm },
});
