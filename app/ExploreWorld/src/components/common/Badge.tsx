import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors, spacing, borderRadius, typography } from '../../theme';
import { palette } from '../../theme/colors';

type BadgeVariant = 'season' | 'distance' | 'category' | 'rating' | 'discount' | 'custom';
type CategoryType = 'monument' | 'hotel' | 'restaurant' | 'activity' | 'transport';

const categoryColors: Record<CategoryType, string> = {
  monument:    palette.monument,
  hotel:       palette.hotel,
  restaurant:  palette.restaurant,
  activity:    palette.activity,
  transport:   palette.transport,
};

const categoryIcons: Record<CategoryType, string> = {
  monument:   '🏛️',
  hotel:      '🏨',
  restaurant: '🍽️',
  activity:   '🎭',
  transport:  '🚌',
};

interface BadgeProps {
  variant?: BadgeVariant;
  /** Alias for variant — accepted for backward compat */
  type?: BadgeVariant;
  label?: string;
  /** Numeric value shown as the label (e.g. rating) */
  value?: number;
  category?: CategoryType;
  backgroundColor?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
  icon?: string;
}

const Badge: React.FC<BadgeProps> = ({
  variant,
  type,
  label,
  value,
  category,
  backgroundColor,
  textColor,
  style,
  icon,
}) => {
  const resolvedVariant: BadgeVariant = type ?? variant ?? 'custom';
  const displayLabel = label ?? (value !== undefined ? String(value) : '');
  let bg = backgroundColor ?? colors.emerald;
  let tc = textColor ?? colors.white;
  let displayIcon = icon;

  if (resolvedVariant === 'season')   { bg = '#F59E0B'; tc = '#fff'; }
  if (resolvedVariant === 'distance') { bg = colors.gray100; tc = colors.textSecondary; }
  if (resolvedVariant === 'rating')   { bg = '#FEF9C3'; tc = '#92400E'; }
  if (resolvedVariant === 'discount') { bg = colors.coral; tc = colors.white; }
  if (resolvedVariant === 'category' && category) {
    bg = categoryColors[category];
    displayIcon = categoryIcons[category];
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      {displayIcon && <Text style={styles.icon}>{displayIcon}</Text>}
      <Text style={[styles.label, { color: tc }]}>{displayLabel}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[2],
    borderRadius: borderRadius.full,
    gap: 4,
  },
  icon: { fontSize: 10 },
  label: {
    ...typography.labelSmall,
    fontWeight: '600',
  },
});

export default Badge;
