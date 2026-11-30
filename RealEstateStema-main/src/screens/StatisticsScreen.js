import { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import ScreenMessage from '../components/ScreenMessage';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import useFocusLoader from '../hooks/useFocusLoader';
import { getAgentStatisticsData } from '../services/requestService';
import { colors, spacing } from '../theme';
import { formatPrice } from '../utils/format';
import { computeStatistics } from '../utils/statistics';

// Agent: statistics on his properties.
export default function StatisticsScreen() {
  const { profile } = useAuth();
  const loader = useCallback(async () => {
    const result = await getAgentStatisticsData(profile.id);
    return computeStatistics(result.properties, result.offers, result.applications);
  }, [profile.id]);
  const { data, loading, error, reload } = useFocusLoader(loader);

  if (loading) return <ScreenMessage loading message="Loading..." />;
  if (error) return <ScreenMessage title="Error" message={error} actionTitle="Try again" onAction={reload} />;

  const sellers = Object.keys(data.activePerSeller);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <StatCard label="Properties" value={data.total} />
        <StatCard label="Active" value={data.active} />
      </View>
      <View style={styles.row}>
        <StatCard label="Under offer" value={data.underOffer} />
        <StatCard label="Sold / rented" value={data.closed} />
      </View>

      <Text style={styles.section}>Average price</Text>
      <Text>For sale: {formatPrice(data.averageSale, 'sale')}</Text>
      <Text>To rent: {formatPrice(data.averageRent, 'rent')}</Text>

      <Text style={styles.section}>Active listings per seller</Text>
      {sellers.map((name) => (
        <Text key={name}>
          {name}: {data.activePerSeller[name]}
        </Text>
      ))}
      {sellers.length === 0 ? <Text style={styles.empty}>No active listing.</Text> : null}

      <Text style={styles.section}>Offers / applications per property</Text>
      {data.requestsPerProperty.map((item) => (
        <Text key={item.id}>
          {item.title}: {item.count}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md },
  row: { flexDirection: 'row' },
  section: { fontSize: 16, fontWeight: 'bold', marginTop: spacing.lg, marginBottom: spacing.xs },
  empty: { color: colors.muted },
});
