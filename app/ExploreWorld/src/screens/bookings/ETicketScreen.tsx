import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppSelector } from '../../store/hooks';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

type Params = { bookingId: string };

const ETicketScreen: React.FC = () => {
  const route    = useRoute<RouteProp<Record<string, Params>, string>>();
  const nav      = useNavigation<any>();
  const insets   = useSafeAreaInsets();
  const bookings = useAppSelector(s => s.bookings.bookings);
  const booking  = bookings.find(b => b.id === route.params.bookingId);

  const onShare = async () => {
    await Share.share({ message: `E-Ticket\nBooking ID: ${booking?.id}\nHotel: ${booking?.hotelName}\nCheck-in: ${booking?.checkIn}` });
  };

  if (!booking) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>Ticket not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing[2] }]}>
        <TouchableOpacity onPress={() => nav.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>E-Ticket</Text>
        <TouchableOpacity onPress={onShare}>
          <Text style={styles.shareText}>⬆ Share</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.body}
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing[8] }}
        showsVerticalScrollIndicator={false}
      >
        {/* Ticket card */}
        <View style={styles.ticket}>
          {/* Top stub */}
          <View style={styles.ticketTop}>
            <Text style={styles.appName}>✈ ExploreWorld</Text>
            <View style={styles.statusRow}>
              <View style={styles.confirmedBadge}>
                <Text style={styles.confirmedText}>✓ CONFIRMED</Text>
              </View>
            </View>
          </View>

          {/* Tear line */}
          <View style={styles.tearLine}>
            <View style={styles.tearCircleLeft} />
            <View style={styles.tearDashes} />
            <View style={styles.tearCircleRight} />
          </View>

          {/* Main ticket body */}
          <View style={styles.ticketBody}>
            <Text style={styles.hotelName}>{booking.hotelName}</Text>
            <Text style={styles.roomType}>{booking.roomType}</Text>

            <View style={styles.infoGrid}>
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>CHECK-IN</Text>
                <Text style={styles.infoValue}>{booking.checkIn || '—'}</Text>
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>CHECK-OUT</Text>
                <Text style={styles.infoValue}>{booking.checkOut || '—'}</Text>
              </View>
              <View style={styles.infoDivider} />
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>GUESTS</Text>
                <Text style={styles.infoValue}>{booking.guests}</Text>
              </View>
            </View>

            <View style={styles.bookingIdRow}>
              <Text style={styles.bookingIdLabel}>Booking Reference</Text>
              <Text style={styles.bookingId}>{booking.id}</Text>
            </View>

            <View style={styles.amountRow}>
              <Text style={styles.amountLabel}>Total Amount Paid</Text>
              <Text style={styles.amountValue}>₹{booking.totalAmount?.toLocaleString() ?? '–'}</Text>
            </View>
          </View>

          {/* QR section */}
          <View style={styles.tearLine}>
            <View style={styles.tearCircleLeft} />
            <View style={styles.tearDashes} />
            <View style={styles.tearCircleRight} />
          </View>

          <View style={styles.qrSection}>
            <Text style={styles.qrInstruction}>Show this QR code at the hotel reception</Text>
            <View style={styles.qrBox}>
              <QRCode
                value={booking.qrData ?? booking.id}
                size={150}
                color={colors.emerald}
                backgroundColor={colors.white}
              />
            </View>
            <Text style={styles.qrId}>{booking.id}</Text>
          </View>
        </View>

        {/* Booked at */}
        <Text style={styles.bookedAt}>
          Booked on {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : 'Unknown'}
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  error: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { ...typography.body, color: colors.textSecondary },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[3],
    backgroundColor: colors.emerald,
  },
  backBtn:     {},
  backBtnText: { ...typography.body, color: colors.white, fontSize: 20 },
  headerTitle: { ...typography.h4, color: colors.white },
  shareText:   { ...typography.label, color: 'rgba(255,255,255,0.9)' },

  body: { flex: 1, padding: spacing[5] },

  ticket: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    ...shadow.md,
    overflow: 'hidden',
    marginBottom: spacing[4],
  },

  ticketTop: {
    backgroundColor: colors.emerald,
    padding: spacing[5],
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appName:       { ...typography.h4, color: colors.white },
  statusRow:     {},
  confirmedBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
  },
  confirmedText: { ...typography.caption, color: colors.white, fontWeight: '700' },

  tearLine: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: -spacing[3],
  },
  tearCircleLeft: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.background,
    marginLeft: -12,
  },
  tearCircleRight: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.background,
    marginRight: -12,
    marginLeft: 'auto',
  },
  tearDashes: {
    flex: 1,
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: colors.gray200,
    marginHorizontal: spacing[2],
  },

  ticketBody: { padding: spacing[5] },
  hotelName: { ...typography.h3, color: colors.textPrimary, marginBottom: 4 },
  roomType:  { ...typography.label, color: colors.textSecondary, marginBottom: spacing[4] },

  infoGrid: { flexDirection: 'row', marginBottom: spacing[4] },
  infoCol:  { flex: 1, alignItems: 'center' },
  infoDivider: { width: 1, backgroundColor: colors.gray100, marginHorizontal: spacing[2] },
  infoLabel: { ...typography.caption, color: colors.textSecondary, letterSpacing: 1, marginBottom: 4 },
  infoValue: { ...typography.label, color: colors.textPrimary },

  bookingIdRow: { marginBottom: spacing[3] },
  bookingIdLabel: { ...typography.caption, color: colors.textSecondary, marginBottom: 2 },
  bookingId: { ...typography.label, color: colors.textPrimary, fontFamily: 'monospace' },

  amountRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amountLabel: { ...typography.body, color: colors.textSecondary },
  amountValue: { ...typography.h4, color: colors.emerald },

  qrSection: { padding: spacing[5], alignItems: 'center' },
  qrInstruction: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing[3], textAlign: 'center' },
  qrBox: {
    width: 150,
    height: 150,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.gray200,
    marginBottom: spacing[3],
  },
  qrId: { ...typography.caption, color: colors.textSecondary, fontFamily: 'monospace' },

  bookedAt: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
});

export default ETicketScreen;
