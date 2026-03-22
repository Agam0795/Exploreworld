import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Callout } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useLocation } from '../../hooks/useLocation';
import { destinations } from '../../constants/mockData';
import { calcDistanceKm, formatDistance, formatETA } from '../../utils/formatters';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';
import { palette } from '../../theme/colors';

const { height } = Dimensions.get('window');

const CATEGORIES = [
  { id: 'all',        label: 'All',        emoji: '🌐' },
  { id: 'monument',   label: 'Monuments',  emoji: '🏛️' },
  { id: 'hotel',      label: 'Hotels',     emoji: '🏨' },
  { id: 'restaurant', label: 'Eats',       emoji: '🍽️' },
  { id: 'activity',   label: 'Activities', emoji: '🎭' },
  { id: 'transport',  label: 'Transport',  emoji: '🚌' },
];

const categoryColor: Record<string, string> = {
  monument:   palette.monument,
  hotel:      palette.hotel,
  restaurant: palette.restaurant,
  activity:   palette.activity,
  transport:  palette.transport,
};

const ExploreScreen: React.FC = () => {
  const insets   = useSafeAreaInsets();
  const nav      = useNavigation<any>();
  const mapRef   = useRef<MapView>(null);
  const { location } = useLocation();

  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedPlace, setSelectedPlace]   = useState<typeof destinations[0] | null>(null);

  const filtered = destinations.filter(
    d => activeCategory === 'all' || d.category === activeCategory,
  );

  const goToDetail = (id: string) => {
    nav.navigate('DestinationDetail', { id });
  };

  const goToNavigation = (id: string) => {
    nav.navigate('Navigation', { destinationId: id });
  };

  const initialRegion = {
    latitude:       location?.latitude  ?? 20.5937,
    longitude:      location?.longitude ?? 78.9629,
    latitudeDelta:  5,
    longitudeDelta: 5,
  };

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton
        showsCompass
      >
        {filtered.map(dest => (
          <Marker
            key={dest.id}
            coordinate={{ latitude: dest.latitude, longitude: dest.longitude }}
            onPress={() => setSelectedPlace(dest)}
            pinColor={categoryColor[dest.category] ?? colors.coral}
          >
            <View style={[styles.pin, { backgroundColor: categoryColor[dest.category] ?? colors.coral }]}>
              <Text style={styles.pinText}>
                {dest.category === 'monument' ? '🏛️'
                  : dest.category === 'hotel' ? '🏨'
                  : dest.category === 'restaurant' ? '🍽️'
                  : dest.category === 'activity' ? '🎭'
                  : '🚌'}
              </Text>
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Category filter bar */}
      <View style={[styles.filterBar, { top: insets.top + spacing[2] }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity
              key={cat.id}
              onPress={() => { setActiveCategory(cat.id); setSelectedPlace(null); }}
              style={[styles.filterChip, activeCategory === cat.id && styles.filterChipActive]}
            >
              <Text style={styles.filterEmoji}>{cat.emoji}</Text>
              <Text style={[styles.filterLabel, activeCategory === cat.id && styles.filterLabelActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Bottom sheet preview */}
      {selectedPlace && (
        <View style={[styles.previewSheet, { paddingBottom: insets.bottom + spacing[4] }]}>
          <View style={styles.previewHandle} />
          <View style={styles.previewContent}>
            <View style={styles.previewBody}>
              <Text style={styles.previewName}>{selectedPlace.name}</Text>
              <Text style={styles.previewCity}>
                📍 {selectedPlace.city}, {selectedPlace.country}
              </Text>
              <View style={styles.previewMeta}>
                <Text style={styles.previewRating}>⭐ {selectedPlace.rating}</Text>
                {location && (
                  <Text style={styles.previewDist}>
                    {formatDistance(
                      calcDistanceKm(
                        location.latitude,
                        location.longitude,
                        selectedPlace.latitude,
                        selectedPlace.longitude,
                      ),
                    )}
                    {' · '}
                    {formatETA(
                      calcDistanceKm(
                        location.latitude,
                        location.longitude,
                        selectedPlace.latitude,
                        selectedPlace.longitude,
                      ),
                      'drive',
                    )}{' by car'}
                  </Text>
                )}
              </View>
            </View>
            <View style={styles.previewActions}>
              <TouchableOpacity
                style={styles.navBtn}
                onPress={() => goToNavigation(selectedPlace.id)}
              >
                <Text style={styles.navBtnText}>Navigate</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.detailBtn}
                onPress={() => goToDetail(selectedPlace.id)}
              >
                <Text style={styles.detailBtnText}>Details →</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },

  filterBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: spacing[4],
    zIndex: 10,
  },
  filterRow: { gap: spacing[2] },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1.5],
    borderRadius: borderRadius.full,
    gap: 4,
    ...shadow.sm,
  },
  filterChipActive: { backgroundColor: colors.emerald },
  filterEmoji: { fontSize: 13 },
  filterLabel: { ...typography.labelSmall, color: colors.textPrimary },
  filterLabelActive: { color: colors.white },

  pin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
    ...shadow.base,
  },
  pinText: { fontSize: 16 },

  previewSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    ...shadow.lg,
  },
  previewHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.gray200,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: spacing[3],
    marginBottom: spacing[3],
  },
  previewContent: {
    paddingHorizontal: spacing[5],
  },
  previewBody: { marginBottom: spacing[4] },
  previewName: { ...typography.h3, color: colors.textPrimary },
  previewCity: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },
  previewMeta: { flexDirection: 'row', gap: spacing[3], marginTop: spacing[2] },
  previewRating: { ...typography.label, color: colors.textPrimary },
  previewDist: { ...typography.label, color: colors.textSecondary },
  previewActions: { flexDirection: 'row', gap: spacing[3], marginBottom: spacing[2] },
  navBtn: {
    flex: 1,
    backgroundColor: colors.emerald,
    paddingVertical: spacing[3],
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  navBtnText: { ...typography.button, color: colors.white },
  detailBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.emerald,
    paddingVertical: spacing[3],
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  detailBtnText: { ...typography.button, color: colors.emerald },
});

export default ExploreScreen;
