import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppDispatch } from '../../store/hooks';
import { createBookingAsync, addBooking } from '../../store/slices/bookingsSlice';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { transportOptions } from '../../constants/mockData';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

const FROM_OPTIONS = ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Hyderabad'];
const TO_OPTIONS   = ['Agra', 'Jaipur', 'Goa', 'Kolkata', 'Kerala'];

const TransportSearchScreen: React.FC = () => {
  const nav     = useNavigation<any>();
  const insets  = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const isAuthenticated = useSelector((s: RootState) => s.auth.user !== null);

  const [from, setFrom]   = useState('Delhi');
  const [to, setTo]       = useState('Agra');
  const [date, setDate]   = useState('');
  const [loading, setLoading] = useState<string | null>(null);

  const handleBook = async (transport: typeof transportOptions[0]) => {
    setLoading(transport.id);
    try {
      if (isAuthenticated) {
        const result = await dispatch(createBookingAsync({
          type: transport.type?.toLowerCase() ?? 'transport',
          itemId: transport.id,
          itemName: `${transport.type}: ${from} → ${to}`,
          checkIn: date || new Date().toISOString().split('T')[0],
          guests: 1,
          totalPrice: transport.price,
          currency: 'INR',
        }));
        if (createBookingAsync.fulfilled.match(result)) {
          nav.navigate('BookingConfirmation', { bookingId: result.payload.id });
          return;
        }
      }

      // Offline / guest fallback
      const bookingId = `TR${Date.now()}`;
      dispatch(addBooking({
        id: bookingId,
        hotelId: transport.id,
        hotelName: `${transport.type}: ${from} → ${to}`,
        roomType: transport.type,
        checkIn: date || 'TBD',
        checkOut: '',
        guests: 1,
        totalAmount: transport.price,
        status: 'confirmed',
        qrData: JSON.stringify({ bookingId, from, to, date }),
        createdAt: new Date().toISOString(),
      }));
      nav.navigate('BookingConfirmation', { bookingId });
    } finally {
      setLoading(null);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={[colors.emerald, '#2d6a4f']}
        style={[styles.header, { paddingTop: insets.top + spacing[4] }]}
      >
        <TouchableOpacity onPress={() => nav.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Transport</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: spacing[5], paddingBottom: insets.bottom + spacing[8] }}>
        {/* Route selector */}
        <View style={styles.routeCard}>
          <View style={styles.routeField}>
            <Text style={styles.routeLabel}>From</Text>
            <View style={styles.routeChips}>
              {FROM_OPTIONS.map(city => (
                <TouchableOpacity
                  key={city}
                  style={[styles.chip, from === city && styles.chipActive]}
                  onPress={() => setFrom(city)}
                >
                  <Text style={[styles.chipText, from === city && styles.chipTextActive]}>{city}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.swapRow}>
            <View style={styles.routeDivider} />
            <TouchableOpacity
              style={styles.swapBtn}
              onPress={() => { const tmp = from; setFrom(to); setTo(tmp); }}
            >
              <Text style={styles.swapBtnText}>⇅</Text>
            </TouchableOpacity>
            <View style={styles.routeDivider} />
          </View>
          <View style={styles.routeField}>
            <Text style={styles.routeLabel}>To</Text>
            <View style={styles.routeChips}>
              {TO_OPTIONS.map(city => (
                <TouchableOpacity
                  key={city}
                  style={[styles.chip, to === city && styles.chipActive]}
                  onPress={() => setTo(city)}
                >
                  <Text style={[styles.chipText, to === city && styles.chipTextActive]}>{city}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Results */}
        <Text style={styles.resultsTitle}>Available Options</Text>
        {transportOptions.map(t => (
          <View key={t.id} style={styles.transportCard}>
            <View style={styles.transportLeft}>
              <Text style={styles.transportIcon}>
                {t.type === 'flight' ? '✈️' : t.type === 'train' ? '🚂' : '🚌'}
              </Text>
            </View>
            <View style={styles.transportBody}>
              <Text style={styles.transportName}>{t.operator}</Text>
              <Text style={styles.transportRoute}>{from} → {to}</Text>
              <View style={styles.transportMeta}>
                <Text style={styles.transportDuration}>⏱ {t.duration}</Text>
                {t.class && <Text style={styles.transportAmenity}>{t.class}</Text>}
              </View>
            </View>
            <View style={styles.transportRight}>
              <Text style={styles.transportPrice}>₹{t.price.toLocaleString()}</Text>
              <TouchableOpacity
                style={styles.bookTransportBtn}
                onPress={() => handleBook(t)}
                disabled={loading === t.id}
              >
                {loading === t.id
                  ? <ActivityIndicator color={colors.white} size="small" />
                  : <Text style={styles.bookTransportText}>Book</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
    gap: spacing[3],
  },
  backBtn:     {},
  backBtnText: { ...typography.body, color: colors.white, fontSize: 20 },
  headerTitle: { ...typography.h3, color: colors.white },

  routeCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    padding: spacing[4],
    marginBottom: spacing[5],
    ...shadow.md,
  },
  routeField: { marginBottom: spacing[3] },
  routeLabel: { ...typography.label, color: colors.textSecondary, marginBottom: spacing[2] },
  routeChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  chip:       { paddingHorizontal: spacing[3], paddingVertical: spacing[1.5], borderRadius: borderRadius.full, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.gray200 },
  chipActive: { backgroundColor: colors.emerald, borderColor: colors.emerald },
  chipText:   { ...typography.caption, color: colors.textSecondary },
  chipTextActive: { color: colors.white, fontWeight: '700' },

  swapRow: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing[2] },
  routeDivider: { flex: 1, height: 1, backgroundColor: colors.gray100 },
  swapBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing[3],
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  swapBtnText: { fontSize: 18, color: colors.emerald },

  resultsTitle: { ...typography.h4, color: colors.textPrimary, marginBottom: spacing[3] },

  transportCard: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    ...shadow.sm,
    alignItems: 'center',
  },
  transportLeft: {
    width: 48,
    height: 48,
    backgroundColor: colors.creamLight,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  transportIcon: { fontSize: 24 },
  transportBody: { flex: 1 },
  transportName: { ...typography.label, color: colors.textPrimary },
  transportRoute: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  transportMeta: { flexDirection: 'row', gap: spacing[2], marginTop: spacing[2] },
  transportDuration: { ...typography.caption, color: colors.textSecondary },
  transportAmenity: {
    ...typography.caption,
    color: colors.textTertiary ?? colors.gray400,
    fontSize: 10,
    backgroundColor: colors.surface,
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  transportRight: { alignItems: 'flex-end', gap: spacing[2] },
  transportPrice: { ...typography.h4, color: colors.emerald },
  bookTransportBtn: {
    backgroundColor: colors.emerald,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.md,
    minWidth: 60,
    alignItems: 'center',
  },
  bookTransportText: { ...typography.label, color: colors.white },
});

export default TransportSearchScreen;
