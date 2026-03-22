import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

const POPULAR = ['Agra', 'Jaipur', 'Goa', 'Kerala', 'Darjeeling', 'Mysore', 'Varanasi', 'Mumbai'];

const HotelSearchScreen: React.FC = () => {
  const nav    = useNavigation<any>();
  const insets = useSafeAreaInsets();

  const [destination, setDestination] = useState('');
  const [checkIn,  setCheckIn]  = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests,   setGuests]   = useState(2);

  const onSearch = () => {
    if (!destination.trim()) return;
    nav.navigate('HotelList', { destination, checkIn, checkOut, guests });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing[8] }}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing[4] }]}>
        <TouchableOpacity onPress={() => nav.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Find Hotels</Text>
      </View>

      {/* Search form */}
      <View style={styles.form}>
        {/* Destination */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>📍 Destination</Text>
          <TextInput
            style={styles.input}
            placeholder="City or property name"
            placeholderTextColor={colors.textTertiary ?? colors.gray400}
            value={destination}
            onChangeText={setDestination}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.fieldLabel}>📅 Check-in</Text>
            <TextInput
              style={styles.input}
              placeholder="DD/MM/YYYY"
              placeholderTextColor={colors.textTertiary ?? colors.gray400}
              value={checkIn}
              onChangeText={setCheckIn}
            />
          </View>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.fieldLabel}>📅 Check-out</Text>
            <TextInput
              style={styles.input}
              placeholder="DD/MM/YYYY"
              placeholderTextColor={colors.textTertiary ?? colors.gray400}
              value={checkOut}
              onChangeText={setCheckOut}
            />
          </View>
        </View>

        {/* Guests */}
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>👥 Guests</Text>
          <View style={styles.guestsRow}>
            <TouchableOpacity
              style={styles.guestBtn}
              onPress={() => setGuests(g => Math.max(1, g - 1))}
            >
              <Text style={styles.guestBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.guestCount}>{guests}</Text>
            <TouchableOpacity
              style={styles.guestBtn}
              onPress={() => setGuests(g => Math.min(10, g + 1))}
            >
              <Text style={styles.guestBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.searchBtn} onPress={onSearch}>
          <Text style={styles.searchBtnText}>🔍  Search Hotels</Text>
        </TouchableOpacity>
      </View>

      {/* Popular destinations chips */}
      <View style={styles.popularSection}>
        <Text style={styles.sectionTitle}>Popular Destinations</Text>
        <View style={styles.chips}>
          {POPULAR.map(city => (
            <TouchableOpacity
              key={city}
              style={styles.chip}
              onPress={() => setDestination(city)}
            >
              <Text style={styles.chipText}>{city}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
    backgroundColor: colors.emerald,
    gap: spacing[3],
  },
  backBtn:      { padding: spacing[1] },
  backBtnText:  { ...typography.body, color: colors.white, fontSize: 20 },
  headerTitle:  { ...typography.h3, color: colors.white },

  form: {
    backgroundColor: colors.white,
    margin: spacing[4],
    borderRadius: borderRadius.xl,
    padding: spacing[5],
    gap: spacing[4],
    ...shadow.md,
  },
  row: { flexDirection: 'row', gap: spacing[3] },
  field: { gap: spacing[1] },
  fieldLabel: { ...typography.labelSmall, color: colors.textSecondary },
  input: {
    borderWidth: 1.5,
    borderColor: colors.gray200,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    ...typography.body,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },

  guestsRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[4] },
  guestBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.gray200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestBtnText: { fontSize: 20, color: colors.textPrimary, lineHeight: 22 },
  guestCount:   { ...typography.h4, color: colors.textPrimary, minWidth: 24, textAlign: 'center' },

  searchBtn: {
    backgroundColor: colors.emerald,
    paddingVertical: spacing[4],
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing[2],
  },
  searchBtnText: { ...typography.button, color: colors.white },

  popularSection: { padding: spacing[5] },
  sectionTitle:   { ...typography.h4, color: colors.textPrimary, marginBottom: spacing[3] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  chip: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    ...shadow.sm,
  },
  chipText: { ...typography.label, color: colors.emerald },
});

export default HotelSearchScreen;
