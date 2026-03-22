import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Text,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadow, spacing, typography } from '../../theme';
import { useHaptics } from '../../hooks/useHaptics';

const TABS = [
  { name: 'HomeTab',      label: 'Home',     icon: '🏠' },
  { name: 'ExploreTab',   label: 'Explore',  icon: '🗺️' },
  { name: 'BookingsTab',  label: 'Bookings', icon: '🎫' },
  { name: 'AIGuideTab',   label: 'AI Guide', icon: '🤖' },
  { name: 'ProfileTab',   label: 'Profile',  icon: '👤' },
];

const TabItem: React.FC<{
  tab: typeof TABS[0];
  isActive: boolean;
  onPress: () => void;
}> = ({ tab, isActive, onPress }) => {
  const scale = useSharedValue(1);
  const { selection } = useHaptics();

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSpring(0.88, {}, () => {
      scale.value = withSpring(1, { damping: 8 });
    });
    selection();
    onPress();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={styles.tabItem}
      activeOpacity={0.8}
    >
      <Animated.View style={[styles.tabContent, animStyle]}>
        {isActive && <View style={styles.activeIndicator} />}
        <Text style={[styles.tabIcon, isActive && styles.activeIcon]}>
          {tab.icon}
        </Text>
        <Text
          style={[
            styles.tabLabel,
            { color: isActive ? colors.tabActive : colors.tabInactive },
          ]}
        >
          {tab.label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
};

const CustomTabBar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: insets.bottom + spacing[1] },
      ]}
    >
      {TABS.map((tab, index) => (
        <TabItem
          key={tab.name}
          tab={tab}
          isActive={state.index === index}
          onPress={() => navigation.navigate(tab.name)}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    paddingTop: spacing[2],
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...shadow.md,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
  },
  tabContent: {
    alignItems: 'center',
    paddingVertical: spacing[1],
  },
  activeIndicator: {
    position: 'absolute',
    top: -spacing[2],
    width: 24,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.emerald,
  },
  tabIcon: {
    fontSize: 22,
    marginBottom: 2,
  },
  activeIcon: {
    // Slightly larger when active
  },
  tabLabel: {
    ...typography.labelSmall,
    fontSize: 10,
  },
});

export default CustomTabBar;
