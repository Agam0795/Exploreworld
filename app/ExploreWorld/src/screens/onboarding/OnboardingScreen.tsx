import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography } from '../../theme';

const { width, height } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    title: 'Discover Hidden Gems',
    subtitle: 'From UNESCO World Heritage Sites to secret street food lanes — explore the world like never before.',
    image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800',
    emoji: '🏛️',
  },
  {
    id: '2',
    title: 'AI-Powered Guide',
    subtitle: 'Ask anything. Get personalized itineraries, cultural insights, and real-time navigation from your AI travel companion.',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800',
    emoji: '🤖',
  },
  {
    id: '3',
    title: 'Book Everything in One App',
    subtitle: 'Hotels, flights, trains, cabs — find the best deals and book instantly with secure payments.',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800',
    emoji: '🎫',
  },
];

const OnboardingScreen: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const navigation = useNavigation<any>();

  const goNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
      setCurrentIndex(prev => prev + 1);
    } else {
      navigation.navigate('PreferenceQuiz');
    }
  };

  const skip = () => navigation.navigate('PreferenceQuiz');

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={e => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            {/* Background image */}
            <View style={styles.imageBg}>
              <Text style={styles.bgEmoji}>{item.emoji}</Text>
            </View>
            <LinearGradient
              colors={['transparent', 'rgba(27,67,50,0.9)', colors.emeraldDark]}
              style={styles.gradient}
            />
            <View style={styles.content}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.subtitle}>{item.subtitle}</Text>
            </View>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dotsRow}>
        {slides.map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i === currentIndex && styles.dotActive]}
          />
        ))}
      </View>

      {/* Buttons */}
      <View style={styles.buttonsRow}>
        <TouchableOpacity onPress={skip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.nextBtn} onPress={goNext}>
          <Text style={styles.nextText}>
            {currentIndex === slides.length - 1 ? 'Get Started' : 'Next →'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.emeraldDark },
  slide: { width, height, justifyContent: 'flex-end' },
  imageBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.emerald,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgEmoji: { fontSize: 160, opacity: 0.25 },
  gradient: { ...StyleSheet.absoluteFillObject },
  content: { padding: spacing[8], paddingBottom: spacing[20] },
  title: { ...typography.h1, color: colors.white, marginBottom: spacing[3] },
  subtitle: { ...typography.bodyLarge, color: 'rgba(255,255,255,0.8)', lineHeight: 26 },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dotActive: {
    width: 24,
    backgroundColor: colors.coral,
  },
  buttonsRow: {
    position: 'absolute',
    bottom: 50,
    left: spacing[8],
    right: spacing[8],
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skipText: { ...typography.body, color: 'rgba(255,255,255,0.6)' },
  nextBtn: {
    backgroundColor: colors.coral,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[8],
    borderRadius: 40,
  },
  nextText: { ...typography.button, color: colors.white },
});

export default OnboardingScreen;
