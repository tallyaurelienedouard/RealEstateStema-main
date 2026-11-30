import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import FilterBar from '../components/FilterBar';
import PropertyCard from '../components/PropertyCard';
import ScreenMessage from '../components/ScreenMessage';
import useFocusLoader from '../hooks/useFocusLoader';
import { getPublishedProperties } from '../services/propertyService';
import { colors, spacing } from '../theme';
import { applyFilters, countActiveFilters, EMPTY_FILTERS } from '../utils/filters';

// Buyer: published properties, with filters.
export default function PropertyListScreen({ navigation }) {
  const { data, loading, refreshing, error, reload } = useFocusLoader(getPublishedProperties);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [showFilters, setShowFilters] = useState(false);

  if (loading) return <ScreenMessage loading message="Loading properties…" />;
  if (error) return <ScreenMessage title="Could not load the properties" message={error} actionTitle="Try again" onAction={reload} />;

  const visible = applyFilters(data, filters);
  const activeCount = countActiveFilters(filters);

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={visible}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => (
        <PropertyCard property={item} onPress={() => navigation.navigate('PropertyDetails', { propertyId: item.id })} />
      )}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View>
          <View style={styles.header}>
            <Text style={styles.count}>
              {visible.length} of {data.length} properties
            </Text>
            <Pressable onPress={() => setShowFilters(!showFilters)} style={styles.filterButton}>
              <Text style={styles.filterButtonText}>
                {showFilters ? 'Hide filters' : 'Filters'}
                {activeCount > 0 ? ` (${activeCount})` : ''}
              </Text>
            </Pressable>
          </View>
          {showFilters ? <FilterBar filters={filters} onChange={setFilters} /> : null}
        </View>
      }
      ListEmptyComponent={
        data.length > 0 ? (
          <ScreenMessage
            title="No property matches your filters"
            actionTitle="Clear filters"
            onAction={() => setFilters(EMPTY_FILTERS)}
          />
        ) : (
          <ScreenMessage title="No property yet" message="Come back soon!" />
        )
      }
      refreshing={refreshing}
      onRefresh={reload}
    />
  );
}

const styles = StyleSheet.create({
  list: { backgroundColor: colors.background },
  content: { padding: spacing.md, flexGrow: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  count: { color: colors.muted },
  filterButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  filterButtonText: { color: colors.primary, fontWeight: '700' },
});
