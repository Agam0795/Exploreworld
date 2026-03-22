import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { colors, spacing, borderRadius, typography } from '../../theme';
import { useHaptics } from '../../hooks/useHaptics';
import Typography from './Typography';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

type Variant = 'primary' | 'secondary' | 'ghost' | 'accent' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  onPress: () => void;
  label: string;
  variant?: Variant;
  size?: Size;
  isLoading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  fullWidth?: boolean;
}

const variantStyles: Record<Variant, { container: ViewStyle; textColor: string }> = {
  primary: {
    container: { backgroundColor: colors.emerald },
    textColor: colors.white,
  },
  secondary: {
    container: { backgroundColor: 'transparent', borderWidth: 2, borderColor: colors.emerald },
    textColor: colors.emerald,
  },
  ghost: {
    container: { backgroundColor: 'transparent' },
    textColor: colors.emerald,
  },
  accent: {
    container: { backgroundColor: colors.coral },
    textColor: colors.white,
  },
  danger: {
    container: { backgroundColor: colors.error },
    textColor: colors.white,
  },
};

const sizeStyles: Record<Size, { container: ViewStyle; textVariant: any }> = {
  sm: {
    container: { paddingVertical: spacing[2], paddingHorizontal: spacing[4], borderRadius: borderRadius.base },
    textVariant: 'label',
  },
  md: {
    container: { paddingVertical: spacing[3], paddingHorizontal: spacing[6], borderRadius: borderRadius.md },
    textVariant: 'button',
  },
  lg: {
    container: { paddingVertical: spacing[4], paddingHorizontal: spacing[8], borderRadius: borderRadius.lg },
    textVariant: 'buttonLarge',
  },
};

const Button: React.FC<ButtonProps> = ({
  onPress,
  label,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  fullWidth = false,
}) => {
  const scale = useSharedValue(1);
  const { impact } = useHaptics();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    if (disabled || isLoading) return;
    scale.value = withSpring(0.95, {}, () => {
      scale.value = withSpring(1);
    });
    impact();
    onPress();
  };

  const { container, textColor } = variantStyles[variant];
  const { container: sizeContainer, textVariant } = sizeStyles[size];

  return (
    <AnimatedTouchable
      onPress={handlePress}
      activeOpacity={0.9}
      disabled={disabled || isLoading}
      style={[
        styles.base,
        container,
        sizeContainer,
        fullWidth && styles.fullWidth,
        (disabled || isLoading) && styles.disabled,
        animatedStyle,
        style,
      ]}
    >
      {leftIcon}
      {isLoading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Typography variant={textVariant} color={textColor} style={textStyle}>
          {label}
        </Typography>
      )}
      {rightIcon}
    </AnimatedTouchable>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
  },
  fullWidth: { width: '100%' },
  disabled: { opacity: 0.5 },
});

export default Button;
