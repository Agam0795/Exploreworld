import { Platform } from 'react-native';

// Font family names loaded via @expo-google-fonts
export const fontFamilies = {
  // Sora — headings
  soraRegular:    'Sora_400Regular',
  soraMedium:     'Sora_500Medium',
  soraSemiBold:   'Sora_600SemiBold',
  soraBold:       'Sora_700Bold',
  soraExtraBold:  'Sora_800ExtraBold',

  // Inter — body / UI
  interRegular:   'Inter_400Regular',
  interMedium:    'Inter_500Medium',
  interSemiBold:  'Inter_600SemiBold',
  interBold:      'Inter_700Bold',
};

// Type scale — sizes in sp
export const fontSizes = {
  xs:   11,
  sm:   13,
  base: 15,
  md:   17,
  lg:   20,
  xl:   24,
  '2xl': 28,
  '3xl': 34,
  '4xl': 42,
};

// Line heights
export const lineHeights = {
  tight:  1.1,
  snug:   1.25,
  normal: 1.5,
  relaxed:1.75,
};

// Letter spacing
export const letterSpacings = {
  tight:  -0.5,
  normal:  0,
  wide:    0.5,
  wider:   1,
};

export const typography = {
  // ── Headings (Sora) ───────────────────────────────────
  hero: {
    fontFamily: fontFamilies.soraExtraBold,
    fontSize:   fontSizes['4xl'],
    lineHeight: fontSizes['4xl'] * lineHeights.tight,
    letterSpacing: letterSpacings.tight,
  },
  h1: {
    fontFamily: fontFamilies.soraBold,
    fontSize:   fontSizes['3xl'],
    lineHeight: fontSizes['3xl'] * lineHeights.snug,
    letterSpacing: letterSpacings.tight,
  },
  h2: {
    fontFamily: fontFamilies.soraBold,
    fontSize:   fontSizes['2xl'],
    lineHeight: fontSizes['2xl'] * lineHeights.snug,
  },
  h3: {
    fontFamily: fontFamilies.soraSemiBold,
    fontSize:   fontSizes.xl,
    lineHeight: fontSizes.xl * lineHeights.snug,
  },
  h4: {
    fontFamily: fontFamilies.soraSemiBold,
    fontSize:   fontSizes.lg,
    lineHeight: fontSizes.lg * lineHeights.normal,
  },

  // ── Body (Inter) ──────────────────────────────────────
  bodyLarge: {
    fontFamily: fontFamilies.interRegular,
    fontSize:   fontSizes.md,
    lineHeight: fontSizes.md * lineHeights.relaxed,
  },
  body: {
    fontFamily: fontFamilies.interRegular,
    fontSize:   fontSizes.base,
    lineHeight: fontSizes.base * lineHeights.normal,
  },
  bodyMedium: {
    fontFamily: fontFamilies.interMedium,
    fontSize:   fontSizes.base,
    lineHeight: fontSizes.base * lineHeights.normal,
  },
  bodySemiBold: {
    fontFamily: fontFamilies.interSemiBold,
    fontSize:   fontSizes.base,
    lineHeight: fontSizes.base * lineHeights.normal,
  },
  bodySmall: {
    fontFamily: fontFamilies.interRegular,
    fontSize:   fontSizes.sm,
    lineHeight: fontSizes.sm * lineHeights.normal,
  },

  // ── UI labels ─────────────────────────────────────────
  label: {
    fontFamily: fontFamilies.interSemiBold,
    fontSize:   fontSizes.sm,
    letterSpacing: letterSpacings.wide,
  },
  labelLarge: {
    fontFamily: fontFamilies.interSemiBold,
    fontSize:   fontSizes.base,
    letterSpacing: letterSpacings.normal,
  },
  labelSmall: {
    fontFamily: fontFamilies.interMedium,
    fontSize:   fontSizes.xs,
    letterSpacing: letterSpacings.wider,
  },
  caption: {
    fontFamily: fontFamilies.interRegular,
    fontSize:   fontSizes.xs,
    lineHeight: fontSizes.xs * lineHeights.relaxed,
  },
  button: {
    fontFamily: fontFamilies.interSemiBold,
    fontSize:   fontSizes.base,
    letterSpacing: letterSpacings.wide,
  },
  buttonLarge: {
    fontFamily: fontFamilies.soraSemiBold,
    fontSize:   fontSizes.md,
    letterSpacing: letterSpacings.normal,
  },
  price: {
    fontFamily: fontFamilies.soraBold,
    fontSize:   fontSizes.xl,
  },
};

export type Typography = typeof typography;
