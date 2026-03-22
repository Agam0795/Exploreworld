import * as Haptics from 'expo-haptics';

export const useHaptics = () => {
  const impact = (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Medium) =>
    Haptics.impactAsync(style);

  const selection = () => Haptics.selectionAsync();

  const notification = (type: Haptics.NotificationFeedbackType = Haptics.NotificationFeedbackType.Success) =>
    Haptics.notificationAsync(type);

  const light = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  const heavy = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

  return { impact, selection, notification, light, heavy };
};
