import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors, shadow, borderRadius, spacing } from '../../theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  elevation?: 'sm' | 'base' | 'md' | 'lg';
  padding?: number;
  radius?: number;
}

const Card: React.FC<CardProps> = ({
  children,
  style,
  elevation = 'base',
  padding = spacing[4],
  radius = borderRadius.md,
}) => {
  return (
    <View
      style={[
        styles.card,
        shadow[elevation],
        { padding, borderRadius: radius },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.backgroundCard,
  },
});

export default Card;
