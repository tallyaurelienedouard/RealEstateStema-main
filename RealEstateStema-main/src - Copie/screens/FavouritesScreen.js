import { useCallback } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import PropertyCard from '../components/PropertyCard';
import ScreenMessage from '../components/ScreenMessage';
import { useAuth } from '../context/AuthContext';
import useFocusLoader from '../hooks/useFocusLoader';
import { getFavourites } from '../services/favouriteService';
import { colors, spacing } from '../theme';

// Buyer: saved properties.
export default function FavouritesScreen({ navigation }) {
  const { profile } = useAuth();
  const loader = useCallback(() => getFavourites(profile.id), [profile.id]);
  const { data, loading, refreshing, error, reload } = useFocusLoader(loader);

  if (loading) return <ScreenMessage loading message="Loading your favourites…" />;
  if (error) return <ScreenMessage title="Could not load your favourites" message={error} actionTitle="Try again" onAction={reload} />;

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={data}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <PropertyCard property={item} onPress={() => navigation.navigate('PropertyDetails', { propertyId: item.id })} />
      )}
      ListHeaderComponent={<Text style={styles.count}>{data.length} saved properties</Text>}
      ListEmptyComponent={
        <ScreenMessage title="No favourite yet" message="Open a property and tap “Save to favourites”." />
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
