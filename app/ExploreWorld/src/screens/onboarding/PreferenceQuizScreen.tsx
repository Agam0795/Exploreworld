import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppDispatch } from '../../store/hooks';
import { setPreferences, setOnboarded } from '../../store/slices/authSlice';
import { requestAllPermissions } from '../../utils/permissions';
import { colors, spacing, typography } from '../../theme';

const PREFERENCES = [
  { id: 'adventure', label: 'Adventure', emoji: '🧗', desc: 'Trekking, rafting, extreme sports' },
  { id: 'beach',     label: 'Beach',     emoji: '🏖️', desc: 'Sun, sand, water sports' },
  { id: 'history',   label: 'History',   emoji: '🏛️', desc: 'Monuments, museums, heritage' },
  { id: 'food',      label: 'Food',      emoji: '🍛', desc: 'Street food, restaurants, cooking' },
  { id: 'budget',    label: 'Budget',    emoji: '💰', desc: 'Smart travel, best value' },
];

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

const PreferenceTile: React.FC<{
  item: typeof PREFERENCES[0];
  isSelected: boolean;
  onPress: () => void;
}> = ({ item, isSelected, onPress }) => {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSpring(0.94, {}, () => {
      scale.value = withSpring(1, { damping: 8 });
    });
    onPress();
  };

  return (
    <AnimatedTouchable
      onPress={handlePress}
      activeOpacity={0.85}
      style={[styles.tile, isSelected && styles.tileSelected, animStyle]}
    >
      <Text style={styles.tileEmoji}>{item.emoji}</Text>
      <Text style={[styles.tileLabel, isSelected && styles.tileLabelSelected]}>
        {item.label}
      </Text>
      <Text style={styles.tileDesc}>{item.desc}</Text>
      {isSelected && <View style={styles.checkmark}><Text>✓</Text></View>}
    </AnimatedTouchable>
  );
};

const PreferenceQuizScreen: React.FC = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const navigation = useNavigation<any>();
  const dispatch   = useAppDispatch();

  const toggle = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id],
    );
  };

  const handleContinue = async () => {
    if (selected.length === 0) {
      Alert.alert('Choose at least one', 'Please pick at least one travel style.');
      return;
    }
    dispatch(setPreferences(selected));

    // Request permissions
    await requestAllPermissions();

    dispatch(setOnboarded(true));
    navigation.replace('Login');
  };

  return (
    <LinearGradient
      colors={[colors.cream, colors.creamDark]}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>What's your travel vibe?</Text>
        <Text style={styles.subtitle}>
          Select all that apply — we'll personalise your experience.
        </Text>
      </View>

      <View style={styles.grid}>
        {PREFERENCES.map(item => (
          <PreferenceTile
            key={item.id}
            item={item}
            isSelected={selected.includes(item.id)}
            onPress={() => toggle(item.id)}
          />
        ))}
      </View>

      <TouchableOpacity
        style={[styles.continueBtn, selected.length === 0 && styles.continueBtnDisabled]}
        onPress={handleContinue}
      >
        <Text style={styles.continueBtnText}>
          Continue ({selected.length} selected)
        </Text>
      </TouchableOpacity>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing[6] },
  header: { paddingTop: 60, paddingBottom: spacing[8] },
  title: { ...typography.h1, color: colors.emerald, marginBottom: spacing[2] },
  subtitle: { ...typography.body, color: colors.textSecondary },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
    justifyContent: 'center',
  },
  tile: {
    width: '44%',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing[4],
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  tileSelected: {
    borderColor: colors.emerald,
    backgroundColor: 'rgba(27,67,50,0.06)',
  },
  tileEmoji: { fontSize: 36, marginBottom: spacing[2] },
  tileLabel: { ...typography.h4, color: colors.textPrimary, marginBottom: spacing[1] },
  tileLabelSelected: { color: colors.emerald },
  tileDesc: { ...typography.caption, color: colors.textSecondary, textAlign: 'center' },
  checkmark: {
    position: 'absolute',
    top: spacing[2],
    right: spacing[2],
    backgroundColor: colors.emerald,
    borderRadius: 12,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueBtn: {
    backgroundColor: colors.emerald,
    marginTop: spacing[8],
    paddingVertical: spacing[4],
    borderRadius: 40,
    alignItems: 'center',
  },
  continueBtnDisabled: { opacity: 0.5 },
  continueBtnText: { ...typography.buttonLarge, color: colors.white },
});

export default PreferenceQuizScreen;
