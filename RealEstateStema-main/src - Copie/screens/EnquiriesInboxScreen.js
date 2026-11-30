import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import ChoicePicker from '../components/ChoicePicker';
import EnquiryItem from '../components/EnquiryItem';
import EnquiryModal from '../components/EnquiryModal';
import ScreenMessage from '../components/ScreenMessage';
import ViewingItem from '../components/ViewingItem';
import useFocusLoader from '../hooks/useFocusLoader';
import { answerViewing, getAgentInbox, replyToEnquiry } from '../services/requestService';
import { colors, spacing } from '../theme';

const TABS = [
  { value: 'open', label: 'To answer' },
  { value: 'answered', label: 'Answered' },
  { value: 'viewings', label: 'Viewings' },
];

// Agent: questions and viewing requests on all his properties.
export default function EnquiriesInboxScreen() {
  const [tab, setTab] = useState('open');
  const [replyTo, setReplyTo] = useState(null);
  const loader = useCallback(() => getAgentInbox(), []);
  const { data, loading, error, reload } = useFocusLoader(loader);

  if (loading) return <ScreenMessage loading message="Loading..." />;
  if (error) return <ScreenMessage title="Error" message={error} actionTitle="Try again" onAction={reload} />;

  async function sendReply(text) {
    await replyToEnquiry(replyTo.id, text);
    setReplyTo(null);
    reload();
  }

  async function answer(viewingId, newStatus) {
    try {
      await answerViewing(viewingId, newStatus);
      reload();
    } catch (e) {
      Alert.alert('Not possible', e.message);
    }
  }

  const enquiries = data.enquiries.filter((enquiry) => enquiry.status === tab);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ChoicePicker options={TABS} value={tab} onChange={setTab} />

      {tab !== 'viewings' &&
        enquiries.map((enquiry) => (
          <EnquiryItem
            key={enquiry.id}
            enquiry={enquiry}
            title={enquiry.buyer.full_name + ' – ' + (enquiry.property ? enquiry.property.title : '')}
            onReply={() => setReplyTo(enquiry)}
          />
        ))}

      {tab === 'viewings' &&
        data.viewings.map((viewing) => (
          <ViewingItem
            key={viewing.id}
            viewing={viewing}
            title={viewing.buyer.full_name + ' – ' + (viewing.property ? viewing.property.title : '')}
            onConfirm={() => answer(viewing.id, 'confirmed')}
            onDecline={() => answer(viewing.id, 'declined')}
          />
        ))}

      {tab !== 'viewings' && enquiries.length === 0 ? <Text style={styles.empty}>No question here.</Text> : null}
      {tab === 'viewings' && data.viewings.length === 0 ? <Text style={styles.empty}>No viewing.</Text> : null}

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
  empty: { color: colors.muted, textAlign: 'center', marginTop: spacing.lg },
});
