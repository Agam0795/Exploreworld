import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocation } from '../../hooks/useLocation';
import { useHaptics } from '../../hooks/useHaptics';
import { emergencyContacts, hospitals } from '../../constants/emergencyData';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

const SOS_TIMER_MS = 3000; // hold 3s to activate SOS

const EmergencyScreen: React.FC = () => {
  const insets  = useSafeAreaInsets();
  const { notification } = useHaptics();
  const { location }     = useLocation();

  const [sosHeld, setSosHeld]   = useState(false);
  const [sosCountdown, setSosCountdown] = useState(SOS_TIMER_MS / 1000);
  const [sosTimerRef] = useState<{ id: ReturnType<typeof setInterval> | null }>({ id: null });
  const [countdownRef] = useState<{ id: ReturnType<typeof setInterval> | null }>({ id: null });

  const onSOSPressIn = () => {
    setSosHeld(true);
    let remaining = SOS_TIMER_MS / 1000;

    countdownRef.id = setInterval(() => {
      remaining -= 1;
      setSosCountdown(remaining);
      if (remaining <= 0) clearInterval(countdownRef.id!);
    }, 1000);

    sosTimerRef.id = setTimeout(() => {
      notification();
      clearInterval(countdownRef.id!);
      setSosHeld(false);
      setSosCountdown(SOS_TIMER_MS / 1000);
      Alert.alert(
        '🚨 SOS Sent',
        `Emergency notification sent.\nYour location: ${location ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : 'Unknown'}\n\nIn a real app this would contact emergency services and your emergency contacts.`,
        [{ text: 'OK' }],
      );
    }, SOS_TIMER_MS);
  };

  const onSOSPressOut = () => {
    setSosHeld(false);
    setSosCountdown(SOS_TIMER_MS / 1000);
    if (sosTimerRef.id)   clearTimeout(sosTimerRef.id);
    if (countdownRef.id)  clearInterval(countdownRef.id);
  };

  const call = (number: string) => {
    Linking.openURL(`tel:${number}`).catch(() =>
      Alert.alert('Call failed', `Dial ${number} manually`),
    );
  };

  // Build a flat India emergency numbers list from the structured data
  const india = emergencyContacts.find(c => c.country === 'India');
  const indiaNumbers = india ? [
    { id: 'police',   label: 'Police',          number: india.police,              icon: '👮' },
    { id: 'ambulance',label: 'Ambulance',        number: india.ambulance,           icon: '🚑' },
    { id: 'fire',     label: 'Fire Brigade',     number: india.fireBrigade,         icon: '🚒' },
    ...(india.coastGuard      ? [{ id: 'coast',   label: 'Coast Guard',    number: india.coastGuard,      icon: '⚓' }] : []),
    ...(india.touristHelpline ? [{ id: 'tourist', label: 'Tourist Helpline',number: india.touristHelpline, icon: '🧳' }] : []),
  ] : [];

  // International: one entry per country (police / universal number)
  const intlContacts = emergencyContacts
    .filter(c => c.country !== 'India')
    .slice(0, 4)
    .map(c => ({ id: c.countryCode, country: c.country, label: 'Emergency', number: c.police }));

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing[8] }}
    >
      {/* Header */}
      <LinearGradient
        colors={['#dc2626', '#991b1b']}
        style={[styles.header, { paddingTop: insets.top + spacing[4] }]}
      >
        <Text style={styles.headerTitle}>🚨 Emergency & Safety</Text>
        <Text style={styles.headerSub}>Stay safe wherever you travel</Text>
      </LinearGradient>

      {/* SOS Button */}
      <View style={styles.sosSection}>
        <Text style={styles.sosLabel}>
          {sosHeld ? `Hold for ${sosCountdown}s…` : 'Hold for Emergency SOS'}
        </Text>
        <TouchableOpacity
          style={[styles.sosBtn, sosHeld && styles.sosBtnActive]}
          onPressIn={onSOSPressIn}
          onPressOut={onSOSPressOut}
          activeOpacity={0.9}
        >
          <Text style={styles.sosBtnText}>🆘 SOS</Text>
          {sosHeld && (
            <Text style={styles.sosBtnCountdown}>{sosCountdown}s</Text>
          )}
        </TouchableOpacity>
        <Text style={styles.sosNote}>Hold button for 3 sec to activate</Text>
      </View>

      {/* Location pill */}
      {location && (
        <View style={styles.locationPill}>
          <Text style={styles.locationText}>
            📍 Current Location: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
          </Text>
        </View>
      )}

      {/* Emergency numbers — India */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🇮🇳 India Emergency Numbers</Text>
        <View style={styles.numbersGrid}>
          {indiaNumbers.map(c => (
            <TouchableOpacity
              key={c.id}
              style={styles.numberCard}
              onPress={() => call(c.number)}
            >
              <Text style={styles.numberIcon}>{c.icon}</Text>
              <Text style={styles.numberLabel}>{c.label}</Text>
              <Text style={styles.numberVal}>{c.number}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* International numbers */}
      {intlContacts.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🌍 International Emergency</Text>
          <View style={styles.intlList}>
            {intlContacts.map(c => (
              <TouchableOpacity
                key={c.id}
                style={styles.intlRow}
                onPress={() => call(c.number)}
              >
                <View style={styles.intlLeft}>
                  <Text style={styles.intlCountry}>{c.country}</Text>
                  <Text style={styles.intlLabel}>{c.label}</Text>
                </View>
                <View style={styles.intlRight}>
                  <Text style={styles.intlNumber}>{c.number}</Text>
                  <View style={styles.callChip}>
                    <Text style={styles.callChipText}>Call →</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Nearby hospitals */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🏥 Nearby Hospitals</Text>
        {hospitals.map(h => (
          <View key={h.id} style={styles.hospitalCard}>
            <View style={styles.hospitalBody}>
              <Text style={styles.hospitalName}>{h.name}</Text>
              <Text style={styles.hospitalAddress}>{h.address}</Text>
              {h.distance && <Text style={styles.hospitalDist}>📍 {h.distance} km away</Text>}
            </View>
            {h.phone && (
              <TouchableOpacity style={styles.hospitalCallBtn} onPress={() => call(h.phone!)}>
                <Text style={styles.hospitalCallText}>📞 Call</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>

      {/* Safety tips */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💡 Safety Tips</Text>
        {[
          'Keep your passport and emergency contacts saved offline',
          'Share your live location with trusted contacts when traveling solo',
          'Carry a small amount of local cash for emergencies',
          'Know the local scam patterns for your destination',
          'Register with your country\'s embassy when traveling abroad',
        ].map((tip, i) => (
          <View key={i} style={styles.tipRow}>
            <Text style={styles.tipBullet}>•</Text>
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[6],
  },
  headerTitle: { ...typography.h2, color: colors.white },
  headerSub:   { ...typography.body, color: 'rgba(255,255,255,0.8)', marginTop: 4 },

  sosSection: { alignItems: 'center', padding: spacing[6] },
  sosLabel:   { ...typography.label, color: colors.textSecondary, marginBottom: spacing[4] },
  sosBtn: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#dc2626',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.lg,
    borderWidth: 6,
    borderColor: '#fecaca',
    gap: 4,
  },
  sosBtnActive: { backgroundColor: '#b91c1c', transform: [{ scale: 0.95 }] },
  sosBtnText:   { fontSize: 28, color: colors.white, fontWeight: '700' },
  sosBtnCountdown: { fontSize: 20, color: colors.white, fontWeight: '900' },
  sosNote: { ...typography.caption, color: colors.textSecondary, marginTop: spacing[3] },

  locationPill: {
    backgroundColor: '#fef9c3',
    borderRadius: borderRadius.full,
    marginHorizontal: spacing[5],
    padding: spacing[3],
    alignItems: 'center',
    marginBottom: spacing[4],
    borderWidth: 1,
    borderColor: '#fde047',
  },
  locationText: { ...typography.caption, color: '#713f12' },

  section:      { padding: spacing[5], paddingTop: 0 },
  sectionTitle: { ...typography.h4, color: colors.textPrimary, marginBottom: spacing[3] },

  numbersGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3] },
  numberCard: {
    width: '47%',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    alignItems: 'center',
    gap: spacing[1],
    ...shadow.sm,
    borderWidth: 1,
    borderColor: colors.gray100,
  },
  numberIcon:  { fontSize: 28 },
  numberLabel: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  numberVal:   { ...typography.h4, color: '#dc2626' },

  intlList: { gap: spacing[3] },
  intlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing[4],
    ...shadow.sm,
  },
  intlLeft:    {},
  intlCountry: { ...typography.label, color: colors.textPrimary },
  intlLabel:   { ...typography.caption, color: colors.textSecondary },
  intlRight:   { alignItems: 'flex-end', gap: 4 },
  intlNumber:  { ...typography.label, color: '#dc2626' },
  callChip: {
    backgroundColor: '#fef2f2',
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing[2],
    paddingVertical: 2,
  },
  callChipText: { ...typography.caption, color: '#dc2626', fontWeight: '700' },

  hospitalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    ...shadow.sm,
  },
  hospitalBody:    { flex: 1 },
  hospitalName:    { ...typography.label, color: colors.textPrimary },
  hospitalAddress: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  hospitalDist:    { ...typography.caption, color: colors.emerald, marginTop: 2 },
  hospitalCallBtn: {
    backgroundColor: '#dc2626',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.md,
  },
  hospitalCallText: { ...typography.label, color: colors.white },

  tipRow: {
    flexDirection: 'row',
    gap: spacing[2],
    marginBottom: spacing[3],
    backgroundColor: colors.surface,
    padding: spacing[3],
    borderRadius: borderRadius.md,
  },
  tipBullet: { color: colors.emerald, fontWeight: '700', fontSize: 16, marginTop: 2 },
  tipText:   { ...typography.bodySmall, color: colors.textSecondary, flex: 1, lineHeight: 20 },
});

export default EmergencyScreen;
