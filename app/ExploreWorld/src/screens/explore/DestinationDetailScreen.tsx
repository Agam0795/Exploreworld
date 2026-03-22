import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Text,
  StyleSheet,
  TouchableOpacity,
  Share,
  Platform,
} from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleWishlist } from '../../store/slices/destinationsSlice';
import { destinations } from '../../constants/mockData';
import HeroGallery from '../../components/destination/HeroGallery';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';
import { formatDistance, calcDistanceKm } from '../../utils/formatters';

type Params = { id: string };

const TABS = ['Overview', 'Photos', 'Reviews', 'Nearby'];

const DestinationDetailScreen: React.FC = () => {
  const route       = useRoute<RouteProp<Record<string, Params>, string>>();
  const nav         = useNavigation<any>();
  const insets      = useSafeAreaInsets();
  const dispatch    = useAppDispatch();
  const wishlist    = useAppSelector(s => s.destinations.wishlist);
  const { location } = useAppSelector(s => s.ui) as any;

  const dest = destinations.find(d => d.id === route.params.id);
  const [activeTab, setActiveTab] = useState(0);

  if (!dest) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>Destination not found</Text>
      </View>
    );
  }

  const isWishlisted = wishlist.includes(dest.id);

  const onShare = async () => {
    await Share.share({ message: `Check out ${dest.name} on ExploreWorld! 🌍` });
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Gallery */}
        <View>
          <HeroGallery images={dest.images} height={320} />
          {/* Back + actions overlay */}
          <View style={[styles.headerOverlay, { top: insets.top + spacing[2] }]}>
            <TouchableOpacity style={styles.iconBtn} onPress={() => nav.goBack()}>
              <Text style={styles.iconBtnText}>←</Text>
            </TouchableOpacity>
            <View style={styles.headerRight}>
              <TouchableOpacity style={styles.iconBtn} onPress={onShare}>
                <Text style={styles.iconBtnText}>⬆</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.iconBtn, isWishlisted && styles.iconBtnActive]}
                onPress={() => dispatch(toggleWishlist(dest.id))}
              >
                <Text style={styles.iconBtnText}>{isWishlisted ? '❤️' : '🤍'}</Text>
              </TouchableOpacity>
            </View>
          </View>
          {/* Title bar on top of image */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.titleOverlay}
          >
            <Text style={styles.nameText}>{dest.name}</Text>
            <Text style={styles.locationText}>📍 {dest.city}, {dest.country}</Text>
            <View style={styles.metaRow}>
              <Badge type="rating" value={dest.rating} />
              <Badge type="season" label={dest.bestSeason} />
              <Badge type="distance" label={`${dest.reviewCount} reviews`} />
            </View>
          </LinearGradient>
        </View>

        {/* Tab bar */}
        <View style={styles.tabRow}>
          {TABS.map((t, i) => (
            <TouchableOpacity
              key={t}
              style={[styles.tab, activeTab === i && styles.tabActive]}
              onPress={() => setActiveTab(i)}
            >
              <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab content */}
        <View style={styles.body}>
          {activeTab === 0 && (
            <View>
              {/* Stats row */}
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>⭐ {dest.rating}</Text>
                  <Text style={styles.statLabel}>Rating</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>👥 {dest.reviewCount.toLocaleString()}</Text>
                  <Text style={styles.statLabel}>Reviews</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statValue}>🌤️ {dest.bestSeason}</Text>
                  <Text style={styles.statLabel}>Best Season</Text>
                </View>
                {dest.entryFee && (
                  <View style={styles.statBox}>
                    <Text style={styles.statValue}>
                      {dest.entryFee.toLowerCase().includes('free') ? 'Free' : dest.entryFee.split('/')[0]?.trim()}
                    </Text>
                    <Text style={styles.statLabel}>Entry</Text>
                  </View>
                )}
              </View>

              {/* Description */}
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.description}>{dest.description}</Text>

              {/* Tags */}
              <View style={styles.tagRow}>
                {dest.tags.map(tag => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>#{tag}</Text>
                  </View>
                ))}
              </View>

              {/* Highlights */}
              {dest.highlights && (
                <>
                  <Text style={styles.sectionTitle}>Highlights</Text>
                  {dest.highlights.map((h, i) => (
                    <View key={i} style={styles.highlight}>
                      <Text style={styles.highlightBullet}>✓</Text>
                      <Text style={styles.highlightText}>{h}</Text>
                    </View>
                  ))}
                </>
              )}

              {/* Tips */}
              {dest.tips && dest.tips.length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>Traveler Tips</Text>
                  {dest.tips.map((tip, i) => (
                    <View key={i} style={styles.tip}>
                      <Text style={styles.tipIcon}>💡</Text>
                      <Text style={styles.tipText}>{tip}</Text>
                    </View>
                  ))}
                </>
              )}
            </View>
          )}

          {activeTab === 1 && (
            <View style={styles.photosGrid}>
              {dest.images.map((img, i) => (
                <View key={i} style={styles.photoCell}>
                  <HeroGallery images={[img]} height={120} />
                </View>
              ))}
            </View>
          )}

          {activeTab === 2 && (
            <View style={styles.reviewsPlaceholder}>
              <Text style={styles.placeholderTitle}>⭐ {dest.rating} / 5.0</Text>
              <Text style={styles.placeholderSub}>{dest.reviewCount.toLocaleString()} reviews from travelers</Text>
            </View>
          )}

          {activeTab === 3 && (
            <View style={styles.nearbyPlaceholder}>
              <Text style={styles.placeholderSub}>Nearby attractions coming soon…</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky CTA */}
      <View style={[styles.cta, { paddingBottom: insets.bottom + spacing[4] }]}>
        <Button
          label="Navigate Here"
          variant="secondary"
          onPress={() => nav.navigate('Navigation', { destinationId: dest.id })}
          style={{ flex: 1 }}
        />
        <Button
          label="Book Now"
          variant="primary"
          onPress={() => nav.navigate('BookingsTab', { screen: 'HotelSearch', params: { destinationId: dest.id } })}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  error: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { ...typography.body, color: colors.textSecondary },

  headerOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    zIndex: 10,
  },
  headerRight: { flexDirection: 'row', gap: spacing[2] },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnActive: { backgroundColor: colors.coral },
  iconBtnText: { color: colors.white, fontSize: 16 },

  titleOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing[4],
    paddingTop: spacing[10],
  },
  nameText: { ...typography.h2, color: colors.white },
  locationText: { ...typography.bodySmall, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  metaRow: { flexDirection: 'row', gap: spacing[2], marginTop: spacing[2] },

  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: colors.gray100,
    backgroundColor: colors.white,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing[3],
    alignItems: 'center',
    borderBottomWidth: 2,
    borderColor: 'transparent',
  },
  tabActive: { borderColor: colors.emerald },
  tabText: { ...typography.label, color: colors.textSecondary },
  tabTextActive: { color: colors.emerald },

  body: { padding: spacing[5] },

  statsRow: {
    flexDirection: 'row',
    gap: spacing[3],
    marginBottom: spacing[5],
    flexWrap: 'wrap',
  },
  statBox: {
    flex: 1,
    minWidth: '20%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing[3],
    alignItems: 'center',
  },
  statValue: { ...typography.label, color: colors.textPrimary },
  statLabel: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },

  sectionTitle: { ...typography.h4, color: colors.textPrimary, marginBottom: spacing[2] },
  description: { ...typography.body, color: colors.textSecondary, lineHeight: 22 },

  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], marginTop: spacing[3], marginBottom: spacing[5] },
  tag: { backgroundColor: colors.creamLight, borderRadius: borderRadius.full, paddingHorizontal: spacing[3], paddingVertical: 4 },
  tagText: { ...typography.caption, color: colors.emerald, fontWeight: '600' },

  highlight: { flexDirection: 'row', gap: spacing[2], marginBottom: spacing[2] },
  highlightBullet: { color: colors.emerald, fontWeight: '700', fontSize: 15 },
  highlightText: { ...typography.body, color: colors.textPrimary, flex: 1 },

  tip: { flexDirection: 'row', gap: spacing[2], marginBottom: spacing[3], backgroundColor: colors.creamLight, padding: spacing[3], borderRadius: borderRadius.md },
  tipIcon: { fontSize: 16 },
  tipText: { ...typography.bodySmall, color: colors.textSecondary, flex: 1 },

  photosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  photoCell: { width: '48%', borderRadius: borderRadius.md, overflow: 'hidden' },

  reviewsPlaceholder: { alignItems: 'center', paddingVertical: spacing[10] },
  nearbyPlaceholder: { alignItems: 'center', paddingVertical: spacing[10] },
  placeholderTitle: { ...typography.h2, color: colors.textPrimary },
  placeholderSub: { ...typography.body, color: colors.textSecondary, marginTop: spacing[2] },

  cta: {
    flexDirection: 'row',
    gap: spacing[3],
    paddingHorizontal: spacing[5],
    paddingTop: spacing[3],
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderColor: colors.gray100,
    ...shadow.base,
  },
});

export default DestinationDetailScreen;
