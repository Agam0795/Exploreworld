import React, { useRef, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Text,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolateColor,
  useDerivedValue,
} from 'react-native-reanimated';
import { colors, spacing, borderRadius, typography, shadow } from '../../theme';
import { useHaptics } from '../../hooks/useHaptics';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onVoicePress?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onSubmit?: () => void;
}

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Where to next?',
  onVoicePress,
  onFocus,
  onBlur,
  onSubmit,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const focusProgress = useSharedValue(0);
  const { selection } = useHaptics();

  const animatedContainer = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      focusProgress.value,
      [0, 1],
      [colors.border, colors.coral],
    ),
    transform: [{ scale: withSpring(isFocused ? 1.01 : 1) }],
  }));

  const handleFocus = () => {
    setIsFocused(true);
    focusProgress.value = withSpring(1);
    selection();
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    focusProgress.value = withSpring(0);
    onBlur?.();
  };

  return (
    <Animated.View style={[styles.container, animatedContainer]}>
      <Text style={styles.icon}>🔍</Text>
      <TextInput
        ref={inputRef}
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.gray400}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={() => onChangeText('')} style={styles.clearBtn}>
          <Text style={styles.clearIcon}>✕</Text>
        </TouchableOpacity>
      )}
      {onVoicePress && (
        <TouchableOpacity onPress={onVoicePress} style={styles.voiceBtn}>
          <Text style={styles.voiceIcon}>🎤</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: spacing[4],
    paddingVertical: Platform.OS === 'ios' ? spacing[3] : spacing[1],
    ...shadow.base,
  },
  icon: { fontSize: 16, marginRight: spacing[2] },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
  },
  clearBtn: { padding: spacing[1] },
  clearIcon: { fontSize: 12, color: colors.gray400 },
  voiceBtn: { padding: spacing[1], marginLeft: spacing[1] },
  voiceIcon: { fontSize: 16 },
});

export default SearchBar;
