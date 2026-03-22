import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { colors, typography } from '../../theme';

type Variant =
  | 'hero' | 'h1' | 'h2' | 'h3' | 'h4'
  | 'bodyLarge' | 'body' | 'bodyMedium' | 'bodySemiBold' | 'bodySmall'
  | 'label' | 'labelSmall' | 'caption' | 'button' | 'buttonLarge' | 'price';

interface TypographyProps extends TextProps {
  variant?: Variant;
  color?: string;
  align?: 'left' | 'center' | 'right';
  children: React.ReactNode;
}

const Typography: React.FC<TypographyProps> = ({
  variant = 'body',
  color,
  align = 'left',
  style,
  children,
  ...props
}) => {
  return (
    <Text
      style={[
        typography[variant],
        { color: color ?? colors.textPrimary, textAlign: align },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
};

export default Typography;
