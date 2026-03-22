import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ImageBackground } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppSelector } from '../../store/hooks';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

const QUICK_ACTIONS = [
  { icon: '🏨', label: 'Hotels',    route: 'HotelSearch'     },
  { icon: '✈️', label: 'Flights',   route: 'TransportSearch' },
  { icon: '🚂', label: 'Trains',    route: 'TransportSearch' },
  { icon: '🎭', label: 'Activities',route: 'HotelSearch'     },
];

const BookingsScreen: React.FC = () => {
  const nav     = useNavigation<any>();
  const insets  = useSafeAreaInsets();
  const bookings = useAppSelector(s => s.bookings.bookings);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing[8] }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header banner */}
      <LinearGradient colors={[colors.emerald, colors.emeraldDark ?? '#0d2b1f']} style={styles.header}>
        <View style={{ paddingTop: insets.top + spacing[4] }}>
          <Text style={styles.headerTitle}>Travel Bookings</Text>
          <Text style={styles.headerSub}>Hotels · Transport · Experiences</Text>
        </View>
      </LinearGradient>

      {/* Quick actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What are you booking?</Text>
        <View style={styles.actionsRow}>
          {QUICK_ACTIONS.map(a => (
            <TouchableOpacity
              key={a.label}
              style={styles.actionCard}
              onPress={() => nav.navigate(a.route)}
            >
              <Text style={styles.actionIcon}>{a.icon}</Text>
              <Text style={styles.actionLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* My Bookings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Bookings</Text>
        {bookings.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🎟️</Text>
            <Text style={styles.emptyTitle}>No bookings yet</Text>
            <Text style={styles.emptyText}>Your confirmed reservations will appear here</Text>
            <TouchableOpacity style={styles.exploreBtn} onPress={() => nav.navigate('HotelSearch')}>
              <Text style={styles.exploreBtnText}>Explore Hotels →</Text>
            </TouchableOpacity>
          </View>
        ) : (
          bookings.map(b => (
            <TouchableOpacity
              key={b.id}
              style={styles.bookingCard}
              onPress={() => nav.navigate('ETicket', { bookingId: b.id })}
            >
              <View style={styles.bookingLeft}>
                <Text style={styles.bookingIcon}>🏨</Text>
              </View>
              <View style={styles.bookingBody}>
                <Text style={styles.bookingName}>{b.hotelName}</Text>
                <Text style={styles.bookingDates}>
                  {b.checkIn} → {b.checkOut} · {b.guests} guest{(b.guests ?? 0) > 1 ? 's' : ''}
                </Text>
                <View style={[styles.statusChip, b.status === 'confirmed' && styles.statusConfirmed]}>
                  <Text style={styles.statusText}>{b.status.toUpperCase()}</Text>
                </View>
              </View>
              <Text style={styles.bookingArrow}>→</Text>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: {
    padding: spacing[5],
    paddingBottom: spacing[6],
  },
  headerTitle: { ...typography.h2, color: colors.white },
  headerSub:   { ...typography.body, color: 'rgba(255,255,255,0.8)', marginTop: 4 },

  section:      { padding: spacing[5] },
  sectionTitle: { ...typography.h4, color: colors.textPrimary, marginBottom: spacing[4] },

  actionsRow: { flexDirection: 'row', gap: spacing[3] },
  actionCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    alignItems: 'center',
    gap: spacing[2],
    ...shadow.sm,
  },
  actionIcon:  { fontSize: 28 },
  actionLabel: { ...typography.labelSmall, color: colors.textPrimary, textAlign: 'center' },

  empty: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing[8],
    alignItems: 'center',
  },
  emptyIcon:  { fontSize: 48, marginBottom: spacing[3] },
  emptyTitle: { ...typography.h4, color: colors.textPrimary },
  emptyText:  { ...typography.bodySmall, color: colors.textSecondary, marginTop: 4, textAlign: 'center' },
  exploreBtn: {
    marginTop: spacing[4],
    backgroundColor: colors.emerald,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.full,
  },
  exploreBtnText: { ...typography.button, color: colors.white },

  bookingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    ...shadow.sm,
  },
  bookingLeft: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.creamLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing[3],
  },
  bookingIcon:  { fontSize: 24 },
  bookingBody:  { flex: 1 },
  bookingName:  { ...typography.label, color: colors.textPrimary },
  bookingDates: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  statusChip: {
    alignSelf: 'flex-start',
    marginTop: 4,
    backgroundColor: colors.gray100,
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusConfirmed: { backgroundColor: '#d1fae5' },
  statusText: { fontSize: 10, fontWeight: '700', color: colors.textSecondary },
  bookingArrow: { ...typography.body, color: colors.textSecondary, marginLeft: spacing[2] },
});

export default BookingsScreen;
