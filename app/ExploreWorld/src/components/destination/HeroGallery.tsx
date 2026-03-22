import React, { useRef, useState } from 'react';
import {
  View,
  FlatList,
  ImageBackground,
  TouchableOpacity,
  Text,
  StyleSheet,
  Dimensions,
  ViewToken,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, borderRadius } from '../../theme';

interface HeroGalleryProps {
  images: string[];
  height?: number;
}

const { width } = Dimensions.get('window');

const HeroGallery: React.FC<HeroGalleryProps> = ({ images, height = 300 }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<FlatList>(null);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0) setActiveIndex(viewableItems[0].index ?? 0);
    },
  );

  return (
    <View style={[styles.container, { height }]}>
      <FlatList
        ref={listRef}
        data={images}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged.current}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={({ item }) => (
          <ImageBackground
            source={{ uri: item }}
            style={{ width, height }}
            resizeMode="cover"
          >
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.6)']}
              style={styles.gradient}
            />
          </ImageBackground>
        )}
      />

      {/* Dot indicators */}
      <View style={styles.dots}>
        {images.map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => listRef.current?.scrollToIndex({ index: i, animated: true })}
            style={[styles.dot, i === activeIndex && styles.dotActive]}
          />
        ))}
      </View>

      {/* Counter badge */}
      <View style={styles.counter}>
        <Text style={styles.counterText}>{activeIndex + 1} / {images.length}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { position: 'relative' },
  gradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%' },
  dots: {
    position: 'absolute',
    bottom: spacing[3],
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dotActive: {
    width: 18,
    backgroundColor: colors.white,
  },
  counter: {
    position: 'absolute',
    top: spacing[4],
    right: spacing[4],
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
  },
  counterText: { color: colors.white, fontSize: 12, fontWeight: '600' },
});

export default HeroGallery;
