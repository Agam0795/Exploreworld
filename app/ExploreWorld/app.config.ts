import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'ExploreWorld',
  slug: 'exploreworld',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  scheme: 'exploreworld',
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#1B4332',
  },
  platforms: ['ios', 'android', 'web'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.exploreworld.app',
    buildNumber: '1',
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        'ExploreWorld uses your location to show nearby attractions, weather, and navigation.',
      NSLocationAlwaysAndWhenInUseUsageDescription:
        'ExploreWorld uses your location to track your journey and provide live navigation.',
      NSCameraUsageDescription:
        'ExploreWorld uses the camera for AR overlays and travel photos.',
      NSMicrophoneUsageDescription:
        'ExploreWorld uses the microphone for voice search and AI voice chat.',
      NSPhotoLibraryUsageDescription:
        'ExploreWorld accesses your photos to personalise your travel journal.',
    },
    associatedDomains: ['applinks:exploreworld.app'],
    config: {
      googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY,
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#1B4332',
    },
    package: 'com.exploreworld.app',
    versionCode: 1,
    permissions: [
      'ACCESS_FINE_LOCATION',
      'ACCESS_COARSE_LOCATION',
      'CAMERA',
      'RECORD_AUDIO',
      'READ_EXTERNAL_STORAGE',
      'WRITE_EXTERNAL_STORAGE',
      'VIBRATE',
      'RECEIVE_BOOT_COMPLETED',
    ],
    intentFilters: [
      {
        action: 'VIEW',
        autoVerify: true,
        data: [{ scheme: 'exploreworld' }],
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ],
    config: {
      googleMaps: {
        apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY,
      },
    },
  },
  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
    name: 'ExploreWorld',
    shortName: 'ExploreWorld',
    description: 'Discover, plan, and book your perfect journey.',
    themeColor: '#1B4332',
    backgroundColor: '#FEFAE0',
  },
  plugins: [
    'expo-router',
    'expo-font',
    [
      'expo-location',
      {
        locationAlwaysAndWhenInUsePermission:
          'Allow ExploreWorld to use your location.',
      },
    ],
    [
      'expo-camera',
      {
        cameraPermission: 'Allow ExploreWorld to access your camera.',
        microphonePermission: 'Allow ExploreWorld to access your microphone.',
      },
    ],
    [
      'expo-notifications',
      {
        icon: './assets/notification-icon.png',
        color: '#1B4332',
      },
    ],
    'expo-av',
    'expo-image-picker',
  ],
  extra: {
    eas: {
      projectId: 'YOUR_EAS_PROJECT_ID',
    },
  },
  owner: 'exploreworld',
});
