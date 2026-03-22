import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setUser } from '../../store/slices/authSlice';
import { signOut } from '../../services/firebase/auth';
import { mockUser } from '../../constants/mockData';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

const MENU_ITEMS = [
  { icon: '📓', label: 'Travel Journal',    route: 'Journal'    },
  { icon: '🗺️', label: 'My Itineraries',   route: 'Itinerary'  },
  { icon: '🎟️', label: 'My Bookings',      route: 'BookingsTab' },
  { icon: '🚨', label: 'Emergency & Safety',route: 'Emergency'  },
  { icon: '⚙️', label: 'Settings',          route: 'Settings'   },
];

const ProfileScreen: React.FC = () => {
  const nav      = useNavigation<any>();
  const insets   = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const authUser = useAppSelector(s => s.auth.user);

  // Use Redux user or fallback to mock
  const user = authUser ?? mockUser;

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          dispatch(setUser(null));
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing[8] }}
    >
      {/* Header with avatar */}
      <LinearGradient
        colors={[colors.emerald, '#2d6a4f']}
        style={[styles.header, { paddingTop: insets.top + spacing[4] }]}
      >
        <View style={styles.avatarWrap}>
          {(user as any).photoURL ? (
            <Image source={{ uri: (user as any).photoURL }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarInitial}>
                {(user as any).displayName?.[0]?.toUpperCase() ?? (user as any).name?.[0]?.toUpperCase() ?? '?'}
              </Text>
            </View>
          )}
        </View>
        <Text style={styles.name}>
          {(user as any).displayName ?? (user as any).name ?? 'Traveler'}
        </Text>
        <Text style={styles.email}>{(user as any).email ?? ''}</Text>

        {/* Stats strip */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{(mockUser as any).stats?.countriesVisited ?? 0}</Text>
            <Text style={styles.statLabel}>Countries</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{(mockUser as any).stats?.citiesExplored ?? 0}</Text>
            <Text style={styles.statLabel}>Cities</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{(mockUser as any).stats?.photosShared ?? 0}</Text>
            <Text style={styles.statLabel}>Photos</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{(mockUser as any).stats?.reviewsWritten ?? 0}</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Badges */}
      {(mockUser as any).badges?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏅 Badges Earned</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.badgesRow}>
              {(mockUser as any).badges.map((b: any) => (
                <View key={b.id} style={[styles.badge, !b.earned && styles.badgeLocked]}>
                  <Text style={styles.badgeIcon}>{b.icon}</Text>
                  <Text style={styles.badgeName}>{b.name}</Text>
                  {!b.earned && <Text style={styles.badgeLockedText}>🔒</Text>}
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      {/* Menu */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Account</Text>
        <View style={styles.menuCard}>
          {MENU_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.menuRow, i < MENU_ITEMS.length - 1 && styles.menuRowBorder]}
              onPress={() => nav.navigate(item.route)}
            >
              <Text style={styles.menuIcon}>{item.icon}</Text>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Sign out */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>ExploreWorld v1.0.0</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[6],
    alignItems: 'center',
  },
  avatarWrap: { marginBottom: spacing[3] },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: colors.white,
  },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: { fontSize: 36, color: colors.white, fontWeight: '700' },
  name:  { ...typography.h3, color: colors.white },
  email: { ...typography.bodySmall, color: 'rgba(255,255,255,0.8)', marginTop: 2, marginBottom: spacing[4] },

  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: borderRadius.lg,
    padding: spacing[3],
    width: '100%',
  },
  statItem:    { flex: 1, alignItems: 'center' },
  statValue:   { ...typography.h4, color: colors.white },
  statLabel:   { ...typography.caption, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.25)' },

  section:      { padding: spacing[5], paddingBottom: 0 },
  sectionTitle: { ...typography.h4, color: colors.textPrimary, marginBottom: spacing[3] },

  badgesRow: { flexDirection: 'row', gap: spacing[3], paddingRight: spacing[5] },
  badge: {
    width: 80,
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing[3],
    gap: 4,
    ...shadow.sm,
  },
  badgeLocked:     { opacity: 0.5 },
  badgeIcon:       { fontSize: 28 },
  badgeName:       { ...typography.caption, color: colors.textPrimary, textAlign: 'center' },
  badgeLockedText: { fontSize: 12 },

  menuCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadow.sm,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[4],
    gap: spacing[3],
  },
  menuRowBorder: { borderBottomWidth: 1, borderColor: colors.gray100 },
  menuIcon:      { fontSize: 20, width: 28 },
  menuLabel:     { ...typography.body, color: colors.textPrimary, flex: 1 },
  menuArrow:     { fontSize: 20, color: colors.textSecondary },

  signOutBtn: {
    borderWidth: 1.5,
    borderColor: '#fecaca',
    borderRadius: borderRadius.md,
    paddingVertical: spacing[4],
    alignItems: 'center',
    marginTop: spacing[5],
  },
  signOutText: { ...typography.button, color: '#dc2626' },

  version: { ...typography.caption, color: colors.gray400, textAlign: 'center', marginTop: spacing[5] },
});

export default ProfileScreen;
