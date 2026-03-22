// ── Palette ───────────────────────────────────────────────
export const palette = {
  // Brand
  emerald:        '#1B4332',
  emeraldLight:   '#2D6A4F',
  emeraldDark:    '#0D2B1E',
  cream:          '#FEFAE0',
  creamLight:     '#FEFCE8',
  creamDark:      '#F5F0C8',
  coral:          '#E76F51',
  coralLight:     '#F4A261',
  coralDark:      '#C85A3C',

  // Neutral
  white:          '#FFFFFF',
  black:          '#0A0A0A',
  gray50:         '#F9FAFB',
  gray100:        '#F3F4F6',
  gray200:        '#E5E7EB',
  gray300:        '#D1D5DB',
  gray400:        '#9CA3AF',
  gray500:        '#6B7280',
  gray600:        '#4B5563',
  gray700:        '#374151',
  gray800:        '#1F2937',
  gray900:        '#111827',

  // Status
  success:        '#22C55E',
  successLight:   '#dcfce7',
  warning:        '#F59E0B',
  warningLight:   '#fef3c7',
  error:          '#EF4444',
  errorLight:     '#fee2e2',
  info:           '#3B82F6',
  infoLight:      '#dbeafe',

  // Map category colours
  monument:       '#8B5CF6',
  hotel:          '#0EA5E9',
  restaurant:     '#F97316',
  activity:       '#10B981',
  transport:      '#6366F1',

  // Overlays
  overlayDark:    'rgba(0,0,0,0.55)',
  overlayMid:     'rgba(0,0,0,0.30)',
  overlayLight:   'rgba(0,0,0,0.12)',
  overlayWhite:   'rgba(255,255,255,0.85)',
};

// ── Semantic tokens ───────────────────────────────────────
export const colors = {
  ...palette,

  // Text
  textPrimary:    palette.gray900,
  textSecondary:  palette.gray500,
  textTertiary:   palette.gray400,
  textInverse:    palette.white,
  textBrand:      palette.emerald,
  textAccent:     palette.coral,

  // Background
  background:     palette.cream,
  backgroundCard: palette.white,
  backgroundDark: palette.emerald,

  // Surface
  surface:        palette.white,
  surfaceElevated:'#FFFFFF',

  // Border
  border:         palette.gray200,
  borderFocus:    palette.coral,

  // Interactive
  primary:        palette.emerald,
  primaryText:    palette.white,
  accent:         palette.coral,
  accentText:     palette.white,

  // Tab bar
  tabActive:      palette.emerald,
  tabInactive:    palette.gray400,
  tabBackground:  palette.white,

  // Status bar
  statusBar:      palette.emerald,
};

export type Colors = typeof colors;
