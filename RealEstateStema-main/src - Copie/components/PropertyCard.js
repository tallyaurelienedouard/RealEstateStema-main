import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import StatusBadge from './StatusBadge';
import { colors, spacing } from '../theme';
import { formatPrice, PROPERTY_TYPE_LABELS } from '../utils/format';

// One property in a list.
export default function PropertyCard({ property, onPress }) {
  const cover = property.property_images?.[0]?.image_url;
  return (
    <Pressable onPress={onPress} style={styles.card}>
      {cover ? <Image source={{ uri: cover }} style={styles.image} /> : null}
      <View style={styles.body}>
        <Text style={styles.title}>{property.title}</Text>
        <Text style={styles.price}>{formatPrice(property.price, property.listing_type)}</Text>
        <Text style={styles.meta}>
          {PROPERTY_TYPE_LABELS[property.property_type]} · {property.listing_type === 'rent' ? 'To rent' : 'For sale'} ·{' '}
          {property.location}
        </Text>
        <StatusBadge status={property.status} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, overflow: 'hidden', marginBottom: spacing.md },
  image: { width: '100%', height: 160 },
  body: { padding: spacing.sm },
  title: { fontSize: 16, fontWeight: 'bold', color: colors.text },
  price: { fontSize: 15, fontWeight: '600', color: colors.primary, marginTop: spacing.xs },
  meta: { fontSize: 13, color: colors.muted, marginVertical: spacing.xs },
});
