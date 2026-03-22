import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch } from '../../store/hooks';
import { createBookingAsync, addBooking } from '../../store/slices/bookingsSlice';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { hotels } from '../../constants/mockData';
import HeroGallery from '../../components/destination/HeroGallery';
import Badge from '../../components/common/Badge';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

type Params = { hotelId: string; checkIn: string; checkOut: string; guests: number };

const HotelDetailScreen: React.FC = () => {
  const route    = useRoute<RouteProp<Record<string, Params>, string>>();
  const nav      = useNavigation<any>();
  const insets   = useSafeAreaInsets();
  const dispatch = useAppDispatch();

  const isAuthenticated = useSelector((s: RootState) => s.auth.user !== null);

  const { hotelId, checkIn, checkOut, guests } = route.params ?? {};
  const hotel = hotels.find(h => h.id === hotelId);

  const [selectedRoom, setSelectedRoom] = useState(0);
  const [loading, setLoading] = useState(false);

  if (!hotel) {
    return <View style={styles.error}><Text>Hotel not found</Text></View>;
  }

  const room = hotel.rooms?.[selectedRoom];

  const handleBook = async () => {
    setLoading(true);
    try {
      const nights = checkIn && checkOut
        ? Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000))
        : 1;
      const total = (room?.price ?? hotel.pricePerNight) * nights;

      if (isAuthenticated) {
        // Save booking to MongoDB backend
        const result = await dispatch(createBookingAsync({
          type: 'hotel',
          itemId: hotel.id,
          itemName: hotel.name,
          roomType: room?.name ?? 'Deluxe Room',
          checkIn,
          checkOut,
          guests,
          totalPrice: total,
          currency: 'INR',
        }));
        if (createBookingAsync.fulfilled.match(result)) {
          nav.navigate('BookingConfirmation', { bookingId: result.payload.id });
          return;
        }
        // If backend fails, fall through to local fallback below
        Alert.alert('Note', 'Could not save to server. Booking saved locally.');
      }

      // Offline / guest fallback
      const bookingId = `BK${Date.now()}`;
      dispatch(addBooking({
        id: bookingId,
        hotelId: hotel.id,
        hotelName: hotel.name,
        roomType: room?.name ?? 'Deluxe Room',
        checkIn,
        checkOut,
        guests,
        totalAmount: total,
        status: 'confirmed',
        qrData: JSON.stringify({ bookingId, hotelId: hotel.id, checkIn, checkOut }),
        createdAt: new Date().toISOString(),
      }));
      nav.navigate('BookingConfirmation', { bookingId });
    } catch {
      Alert.alert('Error', 'Could not complete booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Gallery */}
        <View>
          <HeroGallery images={hotel.images} height={280} />
          <TouchableOpacity
            style={[styles.backBtn, { top: insets.top + spacing[2] }]}
            onPress={() => nav.goBack()}
          >
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          {/* Title */}
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{hotel.name}</Text>
              <Text style={styles.city}>📍 {hotel.city}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.price}>₹{hotel.pricePerNight.toLocaleString()}</Text>
              <Text style={styles.perNight}>/night</Text>
            </View>
          </View>

          {/* Meta */}
          <View style={styles.metaRow}>
            <Badge type="rating" value={hotel.rating} />
            <Badge type="distance" label={`${hotel.reviewCount} reviews`} />
            {hotel.stars > 0 && <Badge type="category" label={`${hotel.stars}★ Hotel`} />}
          </View>

          {/* Description */}
          <Text style={styles.description}>{hotel.description}</Text>

          {/* Amenities */}
          <Text style={styles.sectionTitle}>Amenities</Text>
          <View style={styles.amenitiesGrid}>
            {hotel.amenities.map(a => (
              <View key={a} style={styles.amenity}>
                <Text style={styles.amenityIcon}>✓</Text>
                <Text style={styles.amenityText}>{a}</Text>
              </View>
            ))}
          </View>

          {/* Room selector */}
          {hotel.rooms && hotel.rooms.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Select Room</Text>
              {hotel.rooms.map((r, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.roomCard, i === selectedRoom && styles.roomCardActive]}
                  onPress={() => setSelectedRoom(i)}
                >
                  <View style={styles.roomLeft}>
                    <Text style={styles.roomType}>{r.name}</Text>
                    <View style={styles.roomFeatures}>
                      {r.bedType && <Text style={styles.roomFeature}>🛏 {r.bedType}</Text>}
                      {(r.maxOccupancy ?? r.maxGuests) > 0 && <Text style={styles.roomFeature}>👥 Max {r.maxOccupancy ?? r.maxGuests}</Text>}
                      {r.size && <Text style={styles.roomFeature}>📐 {r.size} m²</Text>}
                    </View>
                  </View>
                  <View style={styles.roomRight}>
                    <Text style={styles.roomPrice}>₹{r.pricePerNight?.toLocaleString() ?? hotel.pricePerNight.toLocaleString()}</Text>
                    <Text style={styles.roomPriceLabel}>/night</Text>
                    {i === selectedRoom && (
                      <View style={styles.selectedBadge}>
                        <Text style={styles.selectedBadgeText}>✓</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </>
          )}

          {/* Booking details summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.sectionTitle}>Booking Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Check-in</Text>
              <Text style={styles.summaryVal}>{checkIn || 'Not selected'}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Check-out</Text>
              <Text style={styles.summaryVal}>{checkOut || 'Not selected'}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Guests</Text>
              <Text style={styles.summaryVal}>{guests || 1}</Text>
            </View>
            <View style={[styles.summaryRow, styles.summaryTotal]}>
              <Text style={styles.totalKey}>Est. Total</Text>
              <Text style={styles.totalVal}>
                ₹{(hotel.pricePerNight * (guests || 1)).toLocaleString()}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* CTA */}
      <View style={[styles.cta, { paddingBottom: insets.bottom + spacing[4] }]}>
        <TouchableOpacity
          style={[styles.bookBtn, loading && styles.bookBtnDisabled]}
          onPress={handleBook}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color={colors.white} />
            : <Text style={styles.bookBtnText}>Book Now — ₹{(hotel.pricePerNight * (guests || 1)).toLocaleString()}</Text>
          }
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  error: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  backBtn: {
    position: 'absolute',
    left: spacing[4],
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    zIndex: 10,
  },
  backBtnText: { ...typography.label, color: colors.white },

  body: { padding: spacing[5] },

  titleRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing[3] },
  name:     { ...typography.h3, color: colors.textPrimary },
  city:     { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },
  price:    { ...typography.h3, color: colors.emerald },
  perNight: { ...typography.caption, color: colors.textSecondary, textAlign: 'right' },

  metaRow:     { flexDirection: 'row', gap: spacing[2], marginBottom: spacing[4] },
  description: { ...typography.body, color: colors.textSecondary, lineHeight: 22, marginBottom: spacing[5] },

  sectionTitle: { ...typography.h4, color: colors.textPrimary, marginBottom: spacing[3] },

  amenitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3], marginBottom: spacing[5] },
  amenity: { flexDirection: 'row', alignItems: 'center', gap: 6, width: '45%' },
  amenityIcon: { color: colors.emerald, fontWeight: '700' },
  amenityText: { ...typography.bodySmall, color: colors.textSecondary },

  roomCard: {
    flexDirection: 'row',
    borderWidth: 1.5,
    borderColor: colors.gray200,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
  },
  roomCardActive: { borderColor: colors.emerald, backgroundColor: '#f0fdf4' },
  roomLeft: { flex: 1 },
  roomRight: { alignItems: 'flex-end' },
  roomType: { ...typography.label, color: colors.textPrimary, marginBottom: spacing[2] },
  roomFeatures: { gap: 4 },
  roomFeature: { ...typography.caption, color: colors.textSecondary },
  roomPrice: { ...typography.h4, color: colors.emerald },
  roomPriceLabel: { ...typography.caption, color: colors.textSecondary },
  selectedBadge: {
    marginTop: spacing[2],
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.emerald,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedBadgeText: { color: colors.white, fontWeight: '700', fontSize: 12 },

  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[4],
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[2] },
  summaryKey: { ...typography.bodySmall, color: colors.textSecondary },
  summaryVal: { ...typography.bodySmall, color: colors.textPrimary, fontWeight: '600' },
  summaryTotal: { borderTopWidth: 1, borderColor: colors.gray200, paddingTop: spacing[3], marginTop: spacing[2] },
  totalKey: { ...typography.label, color: colors.textPrimary },
  totalVal: { ...typography.h4, color: colors.emerald },

  cta: {
    paddingHorizontal: spacing[5],
    paddingTop: spacing[3],
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderColor: colors.gray100,
    ...shadow.base,
  },
  bookBtn: {
    backgroundColor: colors.emerald,
    paddingVertical: spacing[4],
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  bookBtnDisabled: { opacity: 0.7 },
  bookBtnText: { ...typography.button, color: colors.white },
});

export default HotelDetailScreen;
