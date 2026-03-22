import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setUser, setOnboarded } from '../../store/slices/authSlice';
import { signOut } from '../../services/firebase/auth';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

const SettingsScreen: React.FC = () => {
  const nav      = useNavigation<any>();
  const insets   = useSafeAreaInsets();
  const dispatch = useAppDispatch();

  const [notificationsEnabled, setNotifications] = useState(true);
  const [locationEnabled,      setLocation]      = useState(true);
  const [offlineMapsEnabled,   setOfflineMaps]   = useState(false);
  const [darkMode,             setDarkMode]      = useState(false);
  const [hapticEnabled,        setHaptic]        = useState(true);

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => Alert.alert('Not implemented', 'Account deletion requires server-side support.') },
      ],
    );
  };

  const handleSignOut = async () => {
    await signOut();
    dispatch(setUser(null));
  };

  const handleResetOnboarding = () => {
    dispatch(setOnboarded(false));
    Alert.alert('Reset', 'Onboarding will show on next launch.');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing[2] }]}>
        <TouchableOpacity onPress={() => nav.goBack()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing[5], paddingBottom: insets.bottom + spacing[8] }}>

        {/* Notifications */}
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.settingsCard}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowIcon}>🔔</Text>
              <View>
                <Text style={styles.rowLabel}>Push Notifications</Text>
                <Text style={styles.rowSub}>Deals, reminders, tips</Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotifications}
              trackColor={{ false: colors.gray200, true: colors.emerald }}
              thumbColor={colors.white}
            />
          </View>
        </View>

        {/* Privacy */}
        <Text style={styles.sectionTitle}>Privacy</Text>
        <View style={styles.settingsCard}>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowIcon}>📍</Text>
              <View>
                <Text style={styles.rowLabel}>Location Services</Text>
                <Text style={styles.rowSub}>Needed for navigation</Text>
              </View>
            </View>
            <Switch
              value={locationEnabled}
              onValueChange={setLocation}
              trackColor={{ false: colors.gray200, true: colors.emerald }}
              thumbColor={colors.white}
            />
          </View>
        </View>

        {/* App */}
        <Text style={styles.sectionTitle}>App</Text>
        <View style={styles.settingsCard}>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowIcon}>🗺️</Text>
              <View>
                <Text style={styles.rowLabel}>Offline Maps</Text>
                <Text style={styles.rowSub}>Download maps for offline use</Text>
              </View>
            </View>
            <Switch
              value={offlineMapsEnabled}
              onValueChange={setOfflineMaps}
              trackColor={{ false: colors.gray200, true: colors.emerald }}
              thumbColor={colors.white}
            />
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowIcon}>🌙</Text>
              <View>
                <Text style={styles.rowLabel}>Dark Mode</Text>
                <Text style={styles.rowSub}>Coming soon</Text>
              </View>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: colors.gray200, true: colors.emerald }}
              thumbColor={colors.white}
              disabled
            />
          </View>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowIcon}>📳</Text>
              <View>
                <Text style={styles.rowLabel}>Haptic Feedback</Text>
                <Text style={styles.rowSub}>Vibration on interactions</Text>
              </View>
            </View>
            <Switch
              value={hapticEnabled}
              onValueChange={setHaptic}
              trackColor={{ false: colors.gray200, true: colors.emerald }}
              thumbColor={colors.white}
            />
          </View>
        </View>

        {/* Support */}
        <Text style={styles.sectionTitle}>Support</Text>
        <View style={styles.settingsCard}>
          {[
            { icon: '📋', label: 'Privacy Policy',    action: () => Alert.alert('Privacy Policy', 'View at exploreworld.app/privacy') },
            { icon: '📜', label: 'Terms of Service',  action: () => Alert.alert('Terms', 'View at exploreworld.app/terms') },
            { icon: '💬', label: 'Contact Support',   action: () => Alert.alert('Support', 'Email: support@exploreworld.app') },
            { icon: '⭐', label: 'Rate the App',      action: () => Alert.alert('Rate', 'Opens App Store') },
            { icon: '🔄', label: 'Reset Onboarding',  action: handleResetOnboarding },
          ].map((item, i, arr) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.row, i < arr.length - 1 && styles.rowBorder]}
              onPress={item.action}
            >
              <View style={styles.rowLeft}>
                <Text style={styles.rowIcon}>{item.icon}</Text>
                <Text style={styles.rowLabel}>{item.label}</Text>
              </View>
              <Text style={styles.rowArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Danger zone */}
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.settingsCard}>
          <TouchableOpacity style={[styles.row, styles.rowBorder]} onPress={handleSignOut}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowIcon}>🚪</Text>
              <Text style={[styles.rowLabel, styles.dangerText]}>Sign Out</Text>
            </View>
            <Text style={styles.rowArrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={handleDeleteAccount}>
            <View style={styles.rowLeft}>
              <Text style={styles.rowIcon}>🗑️</Text>
              <Text style={[styles.rowLabel, styles.dangerText]}>Delete Account</Text>
            </View>
            <Text style={styles.rowArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>ExploreWorld v1.0.0 · Made with ❤️</Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[3],
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderColor: colors.gray100,
  },
  backBtn:     { ...typography.body, color: colors.textSecondary },
  headerTitle: { ...typography.h4, color: colors.textPrimary },

  sectionTitle: { ...typography.label, color: colors.textSecondary, marginBottom: spacing[2], marginTop: spacing[5] },

  settingsCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadow.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing[4],
  },
  rowBorder: { borderBottomWidth: 1, borderColor: colors.gray100 },
  rowLeft:   { flexDirection: 'row', alignItems: 'center', gap: spacing[3], flex: 1 },
  rowIcon:   { fontSize: 20, width: 28 },
  rowLabel:  { ...typography.body, color: colors.textPrimary },
  rowSub:    { ...typography.caption, color: colors.textSecondary, marginTop: 1 },
  rowArrow:  { fontSize: 20, color: colors.gray400 },
  dangerText: { color: '#dc2626' },

  version: { ...typography.caption, color: colors.gray400, textAlign: 'center', marginTop: spacing[6] },
});

export default SettingsScreen;
