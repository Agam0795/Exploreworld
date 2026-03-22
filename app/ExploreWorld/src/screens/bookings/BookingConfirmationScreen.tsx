import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Share,
  ScrollView,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppSelector } from '../../store/hooks';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

type Params = { bookingId: string };

const BookingConfirmationScreen: React.FC = () => {
  const route   = useRoute<RouteProp<Record<string, Params>, string>>();
  const nav     = useNavigation<any>();
  const insets  = useSafeAreaInsets();
  const bookings = useAppSelector(s => s.bookings.bookings);
  const booking  = bookings.find(b => b.id === route.params.bookingId);

  const onShare = async () => {
    await Share.share({
      message: `My booking at ${booking?.hotelName ?? 'hotel'} is confirmed! 🎉\nBooking ID: ${booking?.id}\nCheck-in: ${booking?.checkIn}`,
    });
  };

  if (!booking) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>Booking not found</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing[8] }]}
    >
      {/* Success banner */}
      <LinearGradient colors={[colors.emerald, '#2d6a4f']} style={[styles.banner, { paddingTop: insets.top + spacing[6] }]}>
        <Text style={styles.checkmark}>✅</Text>
        <Text style={styles.successTitle}>Booking Confirmed!</Text>
        <Text style={styles.successSub}>Your reservation is all set</Text>
      </LinearGradient>

      {/* Booking card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.hotelName}>{booking.hotelName}</Text>
          <View style={styles.confirmedBadge}>
            <Text style={styles.confirmedText}>CONFIRMED</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailsGrid}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Booking ID</Text>
            <Text style={styles.detailValue}>{booking.id}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Room Type</Text>
            <Text style={styles.detailValue}>{booking.roomType}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Check-in</Text>
            <Text style={styles.detailValue}>{booking.checkIn || '—'}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Check-out</Text>
            <Text style={styles.detailValue}>{booking.checkOut || '—'}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Guests</Text>
            <Text style={styles.detailValue}>{booking.guests}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Total Paid</Text>
            <Text style={[styles.detailValue, styles.totalValue]}>
              ₹{booking.totalAmount?.toLocaleString() ?? '—'}
            </Text>
          </View>
        </View>
      </View>

      {/* QR placeholder */}
      <View style={styles.qrSection}>
        <Text style={styles.qrLabel}>Show this at check-in</Text>
        <View style={styles.qrBox}>
          <QRCode
            value={booking.qrData ?? booking.id}
            size={130}
            color={colors.emerald}
            backgroundColor={colors.white}
          />
          <Text style={styles.qrSubtext}>{booking.id}</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.viewTicketBtn} onPress={() => nav.navigate('ETicket', { bookingId: booking.id })}>
          <Text style={styles.viewTicketText}>View E-Ticket</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.shareBtn} onPress={onShare}>
          <Text style={styles.shareBtnText}>⬆ Share</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.homeBtn} onPress={() => nav.navigate('HomeTab')}>
        <Text style={styles.homeBtnText}>Back to Home</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content:   { alignItems: 'center' },
  error: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { ...typography.body, color: colors.textSecondary },

  banner: {
    width: '100%',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[8],
    alignItems: 'center',
  },
  checkmark:    { fontSize: 56, marginBottom: spacing[3] },
  successTitle: { ...typography.h2, color: colors.white },
  successSub:   { ...typography.body, color: 'rgba(255,255,255,0.8)', marginTop: 4 },

  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    marginTop: -spacing[5],
    width: '90%',
    ...shadow.md,
    padding: spacing[5],
    marginBottom: spacing[4],
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[4] },
  hotelName:  { ...typography.h4, color: colors.textPrimary, flex: 1 },
  confirmedBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: spacing[2],
    paddingVertical: 4,
    borderRadius: 6,
  },
  confirmedText: { fontSize: 10, fontWeight: '700', color: '#065f46' },
  divider: { height: 1, backgroundColor: colors.gray100, marginBottom: spacing[4] },

  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[4] },
  detailItem: { width: '45%' },
  detailLabel: { ...typography.caption, color: colors.textSecondary, marginBottom: 2 },
  detailValue: { ...typography.label, color: colors.textPrimary },
  totalValue:  { color: colors.emerald, fontSize: 16 },

  qrSection: { alignItems: 'center', marginBottom: spacing[5] },
  qrLabel:   { ...typography.label, color: colors.textSecondary, marginBottom: spacing[3] },
  qrBox: {
    width: 160,
    height: 160,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.base,
  },
  qrSubtext: { ...typography.caption, color: colors.textSecondary, marginTop: spacing[2] },

  actions: { flexDirection: 'row', gap: spacing[3], width: '90%', marginBottom: spacing[3] },
  viewTicketBtn: {
    flex: 1,
    backgroundColor: colors.emerald,
    paddingVertical: spacing[3],
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  viewTicketText: { ...typography.button, color: colors.white },
  shareBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.emerald,
    paddingVertical: spacing[3],
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  shareBtnText: { ...typography.button, color: colors.emerald },

  homeBtn: {
    width: '90%',
    paddingVertical: spacing[3],
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  homeBtnText: { ...typography.button, color: colors.textSecondary },
});

export default BookingConfirmationScreen;
