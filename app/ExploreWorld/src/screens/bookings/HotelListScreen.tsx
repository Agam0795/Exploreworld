import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { hotels } from '../../constants/mockData';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

type Params = { destination: string; checkIn: string; checkOut: string; guests: number };

const SORT_OPTIONS = ['Recommended', 'Price ↑', 'Price ↓', 'Rating'];

const HotelListScreen: React.FC = () => {
  const route  = useRoute<RouteProp<Record<string, Params>, string>>();
  const nav    = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [sortIdx, setSortIdx] = useState(0);

  const { destination, checkIn, checkOut, guests } = route.params ?? {};

  const sorted = [...hotels].sort((a, b) => {
    if (sortIdx === 1) return a.pricePerNight - b.pricePerNight;
    if (sortIdx === 2) return b.pricePerNight - a.pricePerNight;
    if (sortIdx === 3) return b.rating - a.rating;
    return 0; // recommended — keep original order
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing[2] }]}>
        <TouchableOpacity onPress={() => nav.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>{destination || 'Hotels'}</Text>
          <Text style={styles.headerSub}>
            {checkIn} → {checkOut} · {guests} guest{guests > 1 ? 's' : ''}
          </Text>
        </View>
      </View>

      {/* Sort bar */}
      <View style={styles.sortBar}>
        {SORT_OPTIONS.map((s, i) => (
          <TouchableOpacity
            key={s}
            onPress={() => setSortIdx(i)}
            style={[styles.sortBtn, i === sortIdx && styles.sortBtnActive]}
          >
            <Text style={[styles.sortText, i === sortIdx && styles.sortTextActive]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Hotel cards */}
      <FlatList
        data={sorted}
        keyExtractor={h => h.id}
        contentContainerStyle={{ padding: spacing[4], gap: spacing[4], paddingBottom: insets.bottom + spacing[4] }}
        renderItem={({ item: hotel }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => nav.navigate('HotelDetail', { hotelId: hotel.id, checkIn, checkOut, guests })}
          >
            <ImageBackground
              source={{ uri: hotel.images[0] }}
              style={styles.cardImage}
              resizeMode="cover"
              imageStyle={{ borderRadius: borderRadius.lg }}
            >
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.6)']}
                style={styles.cardGradient}
              />
              <View style={styles.cardBadge}>
                <Text style={styles.cardBadgeText}>⭐ {hotel.rating}</Text>
              </View>
            </ImageBackground>

            <View style={styles.cardBody}>
              <View style={styles.cardTop}>
                <View style={styles.cardTitleBlock}>
                  <Text style={styles.hotelName}>{hotel.name}</Text>
                  <Text style={styles.hotelCity}>📍 {hotel.city}</Text>
                </View>
                <View style={styles.priceBlock}>
                  <Text style={styles.price}>₹{hotel.pricePerNight.toLocaleString()}</Text>
                  <Text style={styles.perNight}>/night</Text>
                </View>
              </View>

              <Text style={styles.description} numberOfLines={2}>{hotel.description}</Text>

              <View style={styles.amenitiesRow}>
                {hotel.amenities.slice(0, 4).map(a => (
                  <View key={a} style={styles.amenityChip}>
                    <Text style={styles.amenityText}>{a}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                style={styles.viewBtn}
                onPress={() => nav.navigate('HotelDetail', { hotelId: hotel.id, checkIn, checkOut, guests })}
              >
                <Text style={styles.viewBtnText}>View Details →</Text>
              </TouchableOpacity>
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[3],
    backgroundColor: colors.emerald,
    gap: spacing[3],
  },
  backBtn:     { padding: spacing[1] },
  backBtnText: { ...typography.body, color: colors.white, fontSize: 20 },
  headerText:  { flex: 1 },
  headerTitle: { ...typography.h4, color: colors.white },
  headerSub:   { ...typography.caption, color: 'rgba(255,255,255,0.8)', marginTop: 2 },

  sortBar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderBottomWidth: 1,
    borderColor: colors.gray100,
    gap: spacing[2],
  },
  sortBtn: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
  },
  sortBtnActive: { backgroundColor: colors.emerald },
  sortText:      { ...typography.caption, color: colors.textSecondary },
  sortTextActive: { color: colors.white, fontWeight: '700' },

  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadow.md,
  },
  cardImage: {
    height: 180,
    justifyContent: 'flex-end',
  },
  cardGradient: { height: '60%', borderRadius: borderRadius.lg },
  cardBadge: {
    position: 'absolute',
    top: spacing[3],
    right: spacing[3],
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
  },
  cardBadgeText: { ...typography.caption, color: colors.white, fontWeight: '700' },

  cardBody: { padding: spacing[4] },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing[2] },
  cardTitleBlock: { flex: 1 },
  hotelName: { ...typography.h4, color: colors.textPrimary },
  hotelCity: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },

  priceBlock: { alignItems: 'flex-end' },
  price:      { ...typography.h4, color: colors.emerald },
  perNight:   { ...typography.caption, color: colors.textSecondary },

  description: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing[3] },

  amenitiesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], marginBottom: spacing[3] },
  amenityChip: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[0.5],
    borderRadius: borderRadius.sm,
  },
  amenityText: { ...typography.caption, color: colors.textSecondary },

  viewBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    backgroundColor: colors.emerald,
    borderRadius: borderRadius.md,
  },
  viewBtnText: { ...typography.label, color: colors.white },
});

export default HotelListScreen;
