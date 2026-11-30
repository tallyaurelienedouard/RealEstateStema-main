import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import ChoicePicker from '../components/ChoicePicker';
import PropertyCard from '../components/PropertyCard';
import ScreenMessage from '../components/ScreenMessage';
import { useAuth } from '../context/AuthContext';
import useFocusLoader from '../hooks/useFocusLoader';
import { getPropertiesByAgent } from '../services/propertyService';
import { colors, spacing } from '../theme';
import { STATUS_LABELS } from '../utils/format';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  ...Object.keys(STATUS_LABELS).map((status) => ({ value: status, label: STATUS_LABELS[status] })),
];

// Agent: all his assigned properties, with a status filter.
export default function AssignedPropertiesScreen({ navigation }) {
  const { profile } = useAuth();
  const loader = useCallback(() => getPropertiesByAgent(profile.id), [profile.id]);
  const { data, loading, refreshing, error, reload } = useFocusLoader(loader);
  const [statusFilter, setStatusFilter] = useState('all');

  if (loading) return <ScreenMessage loading message="Loading assigned properties…" />;
  if (error) return <ScreenMessage title="Could not load the properties" message={error} actionTitle="Try again" onAction={reload} />;

  const visible = statusFilter === 'all' ? data : data.filter((property) => property.status === statusFilter);

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={visible}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <PropertyCard property={item} onPress={() => navigation.navigate('PropertyDetails', { propertyId: item.id })} />
      )}
      ListHeaderComponent={
        <View>
          <ChoicePicker options={STATUS_OPTIONS} value={statusFilter} onChange={setStatusFilter} />
          <Text style={styles.count}>
            {visible.length} of {data.length} properties assigned to you
          </Text>
        </View>
      }
      ListEmptyComponent={
        <ScreenMessage title={data.length > 0 ? 'No property with this status' : 'No property assigned yet'} />
      }
      refreshing={refreshing}
      onRefresh={reload}
    />
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: colors.background },
  content: { padding: spacing.md, flexGrow: 1 },
  count: { color: colors.muted, marginBottom: spacing.sm },
});
