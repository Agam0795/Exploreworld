import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Dimensions,
  ImageBackground,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setAll, setNearby } from '../../store/slices/destinationsSlice';
import { destinations } from '../../constants/mockData';
import { useLocation } from '../../hooks/useLocation';
import { useWeather } from '../../hooks/useWeather';
import { calcDistanceKm, formatDistance, formatCurrency } from '../../utils/formatters';
import SearchBar from '../../components/common/SearchBar';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';
import { deals } from '../../constants/mockData';

const { width } = Dimensions.get('window');
const CARD_W = width * 0.72;

const QuickActions = [
  { label: 'Book Hotel',   emoji: '🏨' },
  { label: 'Plan Trip',    emoji: '🗓️' },
  { label: 'Find Guide',   emoji: '🤖' },
  { label: 'Explore Map',  emoji: '🗺️' },
];

const HomeScreen: React.FC = () => {
  const insets    = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const dispatch  = useAppDispatch();
  const { user }  = useAppSelector(s => s.auth);
  const { trending, nearby } = useAppSelector(s => s.destinations);

  const { location } = useLocation();
  const { weather }  = useWeather(location);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [refreshing, setRefreshing]   = React.useState(false);

  useEffect(() => {
    dispatch(setAll(destinations));
  }, [dispatch]);

  useEffect(() => {
    if (location) {
      const nearbyList = destinations
        .map(d => ({
          ...d,
          distanceKm: calcDistanceKm(
            location.latitude,
            location.longitude,
            d.latitude,
            d.longitude,
          ),
        }))
        .filter(d => (d.distanceKm ?? 999) < 50)
        .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
      dispatch(setNearby(nearbyList));
    }
  }, [location, dispatch]);

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const goToDestination = (id: string) => {
    navigation.navigate('ExploreTab', { screen: 'DestinationDetail', params: { id } });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Emerald header */}
      <LinearGradient colors={[colors.emeraldDark, colors.emerald]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.userName}>{user?.displayName ?? 'Traveller'} 👋</Text>
          </View>
          {weather && (
            <View style={styles.weatherPill}>
              <Text style={styles.weatherText}>
                {weather.temperature}°C · {weather.condition}
              </Text>
              <Text style={styles.weatherCity}>{weather.city}</Text>
            </View>
          )}
        </View>
        <View style={styles.searchWrapper}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Where to next?"
            onVoicePress={() => {}}
          />
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.emerald} />}
      >
        {/* Quick Actions */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
            {QuickActions.map(action => (
              <TouchableOpacity key={action.label} style={styles.chip}>
                <Text style={styles.chipEmoji}>{action.emoji}</Text>
                <Text style={styles.chipLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Trending */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🔥 Trending Now</Text>
            <TouchableOpacity><Text style={styles.seeAll}>See all</Text></TouchableOpacity>
          </View>
          <FlatList
            data={destinations.filter(d => d.isTrending)}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={d => d.id}
            contentContainerStyle={styles.listPad}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => goToDestination(item.id)}
                style={[styles.trendCard, { width: CARD_W }]}
                activeOpacity={0.9}
              >
                <ImageBackground
                  source={{ uri: item.imageUrl }}
                  style={styles.trendCardBg}
                  imageStyle={{ borderRadius: borderRadius.lg }}
                >
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.7)']}
                    style={styles.trendGradient}
                  >
                    {item.isUNESCO && (
                      <View style={styles.unescoChip}>
                        <Text style={styles.unescoText}>UNESCO</Text>
                      </View>
                    )}
                    <Text style={styles.trendName}>{item.name}</Text>
                    <Text style={styles.trendCity}>
                      📍 {item.city}, {item.country}
                    </Text>
                    <View style={styles.trendMeta}>
                      <Text style={styles.rating}>⭐ {item.rating}</Text>
                      <Text style={styles.season}>Best: {item.bestSeason}</Text>
                    </View>
                  </LinearGradient>
                </ImageBackground>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Near You */}
        {nearby.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>📍 Near You</Text>
              <TouchableOpacity><Text style={styles.seeAll}>See all</Text></TouchableOpacity>
            </View>
            <FlatList
              data={nearby.slice(0, 6)}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={d => d.id}
              contentContainerStyle={styles.listPad}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => goToDestination(item.id)}
                  style={styles.nearCard}
                  activeOpacity={0.85}
                >
                  <ImageBackground
                    source={{ uri: item.imageUrl }}
                    style={styles.nearCardBg}
                    imageStyle={{ borderRadius: borderRadius.md }}
                  >
                    <View style={styles.nearDistBadge}>
                      <Text style={styles.nearDistText}>
                        {formatDistance(item.distanceKm ?? 0)}
                      </Text>
                    </View>
                  </ImageBackground>
                  <Text style={styles.nearName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.nearCity}>{item.city}</Text>
                  <Text style={styles.nearRating}>⭐ {item.rating}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}

        {/* Deals */}
        <View style={[styles.section, styles.lastSection]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🏷️ Featured Deals</Text>
            <TouchableOpacity><Text style={styles.seeAll}>See all</Text></TouchableOpacity>
          </View>
          {deals.map(deal => (
            <TouchableOpacity key={deal.id} style={styles.dealCard} activeOpacity={0.9}>
              <ImageBackground
                source={{ uri: deal.imageUrl }}
                style={styles.dealBg}
                imageStyle={{ borderRadius: borderRadius.lg }}
              >
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.75)']}
                  style={styles.dealGradient}
                >
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>{deal.discountPercent}% OFF</Text>
                  </View>
                  <Text style={styles.dealTitle}>{deal.title}</Text>
                  <Text style={styles.dealDest}>📍 {deal.destination}</Text>
                  <View style={styles.dealPriceRow}>
                    <Text style={styles.dealOldPrice}>
                      {formatCurrency(deal.originalPrice)}
                    </Text>
                    <Text style={styles.dealNewPrice}>
                      {formatCurrency(deal.discountedPrice)}
                    </Text>
                    <Text style={styles.dealNights}>/{deal.nights}N</Text>
                  </View>
                </LinearGradient>
              </ImageBackground>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing[5], paddingBottom: spacing[5] },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing[4] },
  greeting: { ...typography.bodySmall, color: 'rgba(255,255,255,0.7)' },
  userName: { ...typography.h3, color: colors.white },
  weatherPill: { alignItems: 'flex-end' },
  weatherText: { ...typography.bodySmall, color: colors.white, fontWeight: '600' },
  weatherCity: { ...typography.caption, color: 'rgba(255,255,255,0.6)' },
  searchWrapper: { marginTop: spacing[2] },

  section: { paddingTop: spacing[6] },
  lastSection: { paddingBottom: spacing[10] },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing[5], marginBottom: spacing[3] },
  sectionTitle: { ...typography.h4, color: colors.textPrimary },
  seeAll: { ...typography.labelSmall, color: colors.coral },

  chipsRow: { paddingHorizontal: spacing[5], gap: spacing[2] },
  chip: {
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    gap: spacing[1],
    ...shadow.sm,
  },
  chipEmoji: { fontSize: 14 },
  chipLabel: { ...typography.label, color: colors.textPrimary, fontSize: 12 },

  listPad: { paddingHorizontal: spacing[5], gap: spacing[3] },

  trendCard: { height: 220, borderRadius: borderRadius.lg },
  trendCardBg: { flex: 1, justifyContent: 'flex-end' },
  trendGradient: { padding: spacing[4], borderRadius: borderRadius.lg, flex: 1, justifyContent: 'flex-end' },
  unescoChip: {
    alignSelf: 'flex-start',
    backgroundColor: colors.coral,
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    marginBottom: spacing[2],
  },
  unescoText: { ...typography.labelSmall, color: colors.white },
  trendName: { ...typography.h4, color: colors.white },
  trendCity: { ...typography.bodySmall, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  trendMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing[2] },
  rating: { ...typography.labelSmall, color: colors.white },
  season: { ...typography.labelSmall, color: 'rgba(255,255,255,0.7)' },

  nearCard: { width: 140 },
  nearCardBg: { width: 140, height: 140, justifyContent: 'flex-end', marginBottom: spacing[2] },
  nearDistBadge: {
    position: 'absolute',
    top: spacing[2],
    right: spacing[2],
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
  },
  nearDistText: { ...typography.labelSmall, color: colors.white },
  nearName: { ...typography.bodyMedium, color: colors.textPrimary },
  nearCity: { ...typography.caption, color: colors.textSecondary },
  nearRating: { ...typography.caption, color: colors.textSecondary },

  dealCard: { marginHorizontal: spacing[5], marginBottom: spacing[4], height: 190, borderRadius: borderRadius.lg },
  dealBg: { flex: 1, justifyContent: 'flex-end' },
  dealGradient: { padding: spacing[4], borderRadius: borderRadius.lg, flex: 1, justifyContent: 'flex-end' },
  discountBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.coral,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.full,
    marginBottom: spacing[2],
  },
  discountText: { ...typography.label, color: colors.white },
  dealTitle: { ...typography.h4, color: colors.white },
  dealDest: { ...typography.bodySmall, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  dealPriceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginTop: spacing[2] },
  dealOldPrice: { ...typography.bodySmall, color: 'rgba(255,255,255,0.55)', textDecorationLine: 'line-through' },
  dealNewPrice: { ...typography.h4, color: colors.cream },
  dealNights: { ...typography.caption, color: 'rgba(255,255,255,0.6)' },
});

export default HomeScreen;
