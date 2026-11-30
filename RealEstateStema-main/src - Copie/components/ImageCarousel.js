import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { colors, spacing } from '../theme';

// Swipeable photos of a property.
export default function ImageCarousel({ images }) {
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);

  if (!images?.length) return <Text style={styles.text}>No photo</Text>;

  return (
    <View>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
      >
        {images.map((image) => (
          <Image key={image.image_url} source={{ uri: image.image_url }} style={{ width, height: 240 }} />
        ))}
      </ScrollView>
      <Text style={styles.text}>
        Photo {index + 1} / {images.length}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  text: { color: colors.muted, textAlign: 'center', padding: spacing.xs },
});
