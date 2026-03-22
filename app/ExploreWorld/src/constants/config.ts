// All config values come from environment variables (EXPO_PUBLIC_ prefix).
// Fill in real values in .env before running.

export const config = {
  googleMapsKey:       process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY ?? '',
  mapboxToken:         process.env.EXPO_PUBLIC_MAPBOX_TOKEN ?? '',
  weatherApiKey:       process.env.EXPO_PUBLIC_WEATHER_API_KEY ?? '',
  claudeApiKey:        process.env.EXPO_PUBLIC_CLAUDE_API_KEY ?? '',
  razorpayKey:         process.env.EXPO_PUBLIC_RAZORPAY_KEY ?? '',

  firebase: {
    apiKey:            process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
    authDomain:        process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
    projectId:         process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
    storageBucket:     process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
    appId:             process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
  },

  // API base URLs
  backendUrl:          process.env.EXPO_PUBLIC_BACKEND_URL ?? 'http://10.0.2.2:5000/api/v1',
  weatherBaseUrl:      'https://api.openweathermap.org/data/2.5',
  placesBaseUrl:       'https://maps.googleapis.com/maps/api/place',
  claudeBaseUrl:       'https://api.anthropic.com/v1',

  // App settings
  nearbyRadiusKm:      50,
  claudeModel:         'claude-sonnet-4-20250514',
  defaultCurrency:     'INR',
  defaultLocale:       'en-IN',
} as const;

// Named exports for direct import convenience
export const ANTHROPIC_API_KEY  = config.claudeApiKey;
export const OPENWEATHER_API_KEY = config.weatherApiKey;
