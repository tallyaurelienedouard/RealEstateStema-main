import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import PrimaryButton from '../components/PrimaryButton';
import PropertyCard from '../components/PropertyCard';
import ScreenMessage from '../components/ScreenMessage';
import { useAuth } from '../context/AuthContext';
import useFocusLoader from '../hooks/useFocusLoader';
import { getPropertiesBySeller } from '../services/propertyService';
import { colors, spacing } from '../theme';

// Seller: all his listings + add button.
export default function MyPropertiesScreen({ navigation }) {
  const { profile } = useAuth();
  const loader = useCallback(() => getPropertiesBySeller(profile.id), [profile.id]);
  const { data, loading, refreshing, error, reload } = useFocusLoader(loader);

  if (loading) return <ScreenMessage loading message="Loading your properties…" />;
  if (error) return <ScreenMessage title="Could not load your properties" message={error} actionTitle="Try again" onAction={reload} />;

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={data}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <PropertyCard property={item} onPress={() => navigation.navigate('PropertyDetails', { propertyId: item.id })} />
      )}
      ListHeaderComponent={
        <View>
          <View style={styles.addButton}>
            <PrimaryButton title="+ Add a property" onPress={() => navigation.navigate('PropertyForm')} />
          </View>
          <Text style={styles.count}>You have {data.length} listing(s)</Text>
        </View>
      }
      ListEmptyComponent={
        <ScreenMessage title="No listing yet" message="Tap “Add a property” to create your first listing." />
      }
      refreshing={refreshing}
      onRefresh={reload}
    />
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: colors.background },
  content: { padding: spacing.md, flexGrow: 1 },
  addButton: { marginBottom: spacing.md },
  count: { color: colors.muted, marginBottom: spacing.sm },
});
