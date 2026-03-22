import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocation } from '../../hooks/useLocation';
import { useHaptics } from '../../hooks/useHaptics';
import { useVoice } from '../../hooks/useVoice';
import { destinations } from '../../constants/mockData';
import { calcDistanceKm, formatDistance, formatETA } from '../../utils/formatters';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

type Params = { destinationId: string };

const STEPS = [
  'Head north on MG Road for 500m',
  'Turn right at the traffic light',
  'Continue straight for 2km',
  'Keep left at the roundabout',
  'Your destination is on the right',
];

const NavigationScreen: React.FC = () => {
  const route   = useRoute<RouteProp<Record<string, Params>, string>>();
  const nav     = useNavigation<any>();
  const insets  = useSafeAreaInsets();
  const mapRef  = useRef<MapView>(null);
  const { location } = useLocation();
  const { light }    = useHaptics();
  const { speak, stop } = useVoice();

  const dest = destinations.find(d => d.id === route.params.destinationId);

  const [currentStep, setCurrentStep] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const distKm = dest && location
    ? calcDistanceKm(location.latitude, location.longitude, dest.latitude, dest.longitude)
    : null;

  const startNavigation = () => {
    setIsNavigating(true);
    light();
    if (voiceEnabled) speak(STEPS[0]);
    // Fit camera to show both user + destination
    if (dest && location && mapRef.current) {
      mapRef.current.fitToCoordinates(
        [
          { latitude: location.latitude, longitude: location.longitude },
          { latitude: dest.latitude,   longitude: dest.longitude   },
        ],
        { edgePadding: { top: 80, right: 40, bottom: 300, left: 40 }, animated: true },
      );
    }
  };

  const nextStep = () => {
    if (currentStep < STEPS.length - 1) {
      const next = currentStep + 1;
      setCurrentStep(next);
      light();
      if (voiceEnabled) speak(STEPS[next]);
    } else {
      Alert.alert('Arrived!', `You have reached ${dest?.name ?? 'your destination'} 🎉`);
      setIsNavigating(false);
      stop();
    }
  };

  const toggleVoice = () => {
    setVoiceEnabled(v => !v);
    if (voiceEnabled) stop();
  };

  if (!dest) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>Destination not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={{
          latitude:  location?.latitude  ?? dest.latitude,
          longitude: location?.longitude ?? dest.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation
        showsCompass
        showsTraffic={isNavigating}
      >
        {/* Destination marker */}
        <Marker
          coordinate={{ latitude: dest.latitude, longitude: dest.longitude }}
          title={dest.name}
          pinColor={colors.emerald}
        />

        {/* Simulated route line */}
        {location && (
          <Polyline
            coordinates={[
              { latitude: location.latitude, longitude: location.longitude },
              { latitude: dest.latitude,   longitude: dest.longitude   },
            ]}
            strokeColor={colors.emerald}
            strokeWidth={4}
            lineDashPattern={[10, 5]}
          />
        )}
      </MapView>

      {/* Back button */}
      <TouchableOpacity
        style={[styles.backBtn, { top: insets.top + spacing[2] }]}
        onPress={() => { stop(); nav.goBack(); }}
      >
        <Text style={styles.backBtnText}>← Back</Text>
      </TouchableOpacity>

      {/* Info + controls panel */}
      <View style={[styles.panel, { paddingBottom: insets.bottom + spacing[4] }]}>
        {/* Distance / ETA strip */}
        <View style={styles.metaBar}>
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>{distKm != null ? formatDistance(distKm) : '–'}</Text>
            <Text style={styles.metaLabel}>Distance</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>
              {distKm != null ? formatETA(distKm, 'drive') : '–'}
            </Text>
            <Text style={styles.metaLabel}>ETA (Drive)</Text>
          </View>
          <View style={styles.metaDivider} />
          <View style={styles.metaItem}>
            <Text style={styles.metaValue}>
              {distKm != null ? formatETA(distKm, 'walk') : '–'}
            </Text>
            <Text style={styles.metaLabel}>ETA (Walk)</Text>
          </View>
        </View>

        {/* Current step */}
        {isNavigating && (
          <View style={styles.stepBox}>
            <Text style={styles.stepNum}>Step {currentStep + 1} / {STEPS.length}</Text>
            <Text style={styles.stepText}>{STEPS[currentStep]}</Text>
          </View>
        )}

        {/* Control buttons */}
        <View style={styles.controls}>
          {!isNavigating ? (
            <TouchableOpacity style={styles.startBtn} onPress={startNavigation}>
              <Text style={styles.startBtnText}>▶  Start Navigation</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity style={styles.voiceBtn} onPress={toggleVoice}>
                <Text style={styles.voiceBtnText}>{voiceEnabled ? '🔊' : '🔇'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.nextBtn} onPress={nextStep}>
                <Text style={styles.nextBtnText}>
                  {currentStep < STEPS.length - 1 ? 'Next Step →' : 'Arrived! 🎉'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.stopBtn}
                onPress={() => { setIsNavigating(false); stop(); }}
              >
                <Text style={styles.stopBtnText}>✕</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  error: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { ...typography.body, color: colors.textSecondary },

  backBtn: {
    position: 'absolute',
    left: spacing[4],
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    zIndex: 10,
  },
  backBtnText: { ...typography.label, color: colors.white },

  panel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    ...shadow.lg,
    padding: spacing[5],
  },

  metaBar: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing[4] },
  metaItem: { flex: 1, alignItems: 'center' },
  metaValue: { ...typography.h4, color: colors.textPrimary },
  metaLabel: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  metaDivider: { width: 1, height: 32, backgroundColor: colors.gray100 },

  stepBox: {
    backgroundColor: colors.emeraldLight ?? colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing[4],
    marginBottom: spacing[4],
    borderLeftWidth: 4,
    borderLeftColor: colors.emerald,
  },
  stepNum: { ...typography.caption, color: colors.emerald, fontWeight: '700', marginBottom: 4 },
  stepText: { ...typography.body, color: colors.textPrimary },

  controls: { flexDirection: 'row', gap: spacing[3] },
  startBtn: {
    flex: 1,
    backgroundColor: colors.emerald,
    paddingVertical: spacing[4],
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  startBtnText: { ...typography.button, color: colors.white },

  voiceBtn: {
    width: 52,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceBtnText: { fontSize: 22 },

  nextBtn: {
    flex: 1,
    backgroundColor: colors.emerald,
    paddingVertical: spacing[4],
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  nextBtnText: { ...typography.button, color: colors.white },

  stopBtn: {
    width: 52,
    backgroundColor: colors.errorLight ?? '#fee',
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopBtnText: { fontSize: 18, color: colors.error },
});

export default NavigationScreen;
