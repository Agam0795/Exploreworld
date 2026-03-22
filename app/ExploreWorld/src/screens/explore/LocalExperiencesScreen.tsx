import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { experiences } from '../../constants/mockData';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

const FILTERS = ['All', 'Food Tour', 'Photo Spot', 'Sunrise', 'Workshop', 'Heritage'];

const LocalExperiencesScreen: React.FC = () => {
  const nav    = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = experiences.filter(
    e => activeFilter === 'All' ||
    e.type?.toLowerCase().includes(activeFilter.toLowerCase()),
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={[colors.coral, '#c0522e']}
        style={[styles.header, { paddingTop: insets.top + spacing[4] }]}
      >
        <Text style={styles.headerTitle}>Local Experiences</Text>
        <Text style={styles.headerSub}>Discover what locals love</Text>
      </LinearGradient>

      {/* Filter bar */}
      <View style={styles.filterBarWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterBar}>
          {FILTERS.map(f => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Experiences list */}
      <FlatList
        data={filtered}
        keyExtractor={e => e.id}
        contentContainerStyle={{ padding: spacing[4], gap: spacing[4], paddingBottom: insets.bottom + spacing[8] }}
        renderItem={({ item: exp }) => (
          <TouchableOpacity style={styles.card} activeOpacity={0.9}>
            {/* Hero image */}
            <ImageBackground
              source={{ uri: exp.imageUrl }}
              style={styles.cardImage}
              resizeMode="cover"
              imageStyle={{ borderTopLeftRadius: borderRadius.xl, borderTopRightRadius: borderRadius.xl }}
            >
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.55)']}
                style={styles.gradient}
              />
              {/* Category badge */}
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{exp.type ?? 'Experience'}</Text>
              </View>
              {/* Duration badge */}
              {exp.duration && (
                <View style={styles.durationBadge}>
                  <Text style={styles.durationText}>⏱ {exp.duration}</Text>
                </View>
              )}
            </ImageBackground>

            {/* Card body */}
            <View style={styles.cardBody}>
              <View style={styles.cardTop}>
                <Text style={styles.expName}>{exp.title}</Text>
                <View style={styles.priceWrap}>
                  <Text style={styles.price}>
                    {!exp.price || exp.price === 'Free entry' ? 'Free' : exp.price}
                  </Text>
                </View>
              </View>

              <Text style={styles.location}>📍 {exp.city}</Text>
              <Text style={styles.description} numberOfLines={2}>{exp.description}</Text>

              <View style={styles.cardFooter}>
                <View style={styles.ratingRow}>
                  <Text style={styles.rating}>⭐ {exp.rating ?? '4.8'}</Text>
                </View>
                <TouchableOpacity style={styles.bookBtn}>
                  <Text style={styles.bookBtnText}>Book Now</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[6],
  },
  headerTitle: { ...typography.h2, color: colors.white },
  headerSub:   { ...typography.body, color: 'rgba(255,255,255,0.85)', marginTop: 4 },

  filterBarWrap: { backgroundColor: colors.white, borderBottomWidth: 1, borderColor: colors.gray100 },
  filterBar:     { paddingHorizontal: spacing[4], paddingVertical: spacing[3], gap: spacing[2] },
  filterChip: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  filterChipActive: { backgroundColor: colors.coral, borderColor: colors.coral },
  filterText:       { ...typography.caption, color: colors.textSecondary },
  filterTextActive: { color: colors.white, fontWeight: '700' },

  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadow.md,
  },
  cardImage: {
    height: 200,
    justifyContent: 'flex-end',
  },
  gradient: { height: '60%' },
  categoryBadge: {
    position: 'absolute',
    top: spacing[3],
    left: spacing[3],
    backgroundColor: colors.coral,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
  },
  categoryText: { ...typography.caption, color: colors.white, fontWeight: '700' },
  durationBadge: {
    position: 'absolute',
    top: spacing[3],
    right: spacing[3],
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
  },
  durationText: { ...typography.caption, color: colors.white },

  cardBody:    { padding: spacing[4] },
  cardTop:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  expName:     { ...typography.h4, color: colors.textPrimary, flex: 1 },
  priceWrap:   { alignItems: 'flex-end' },
  originalPrice: { ...typography.caption, color: colors.textSecondary, textDecorationLine: 'line-through' },
  price:       { ...typography.h4, color: colors.coral },

  location:    { ...typography.caption, color: colors.textSecondary, marginBottom: spacing[2] },
  description: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing[3] },

  tagsRow: { flexDirection: 'row', gap: spacing[2], marginBottom: spacing[3] },
  tag:     { backgroundColor: colors.creamLight, borderRadius: borderRadius.full, paddingHorizontal: spacing[2], paddingVertical: 3 },
  tagText: { ...typography.caption, color: colors.emerald },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ratingRow:  { flexDirection: 'row', gap: spacing[2], alignItems: 'center' },
  rating:     { ...typography.label, color: colors.textPrimary },
  bookings:   { ...typography.caption, color: colors.textSecondary },
  bookBtn: {
    backgroundColor: colors.coral,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.md,
  },
  bookBtnText: { ...typography.label, color: colors.white },
});

export default LocalExperiencesScreen;
