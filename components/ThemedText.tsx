import React from 'react';
import { Text, TextProps, useColorScheme } from 'react-native';
import { Colors, Typography } from '@/constants/theme';
import { useSettingsStore } from '@/store/settingsStore';

type TypographyVariant = keyof typeof Typography;

type Props = TextProps & {
  variant?: TypographyVariant;
  color?: string;
  secondary?: boolean;
  tertiary?: boolean;
};

export const ThemedText: React.FC<Props> = ({
  style,
  variant = 'bodyMedium',
  color,
  secondary,
  tertiary,
  ...props
}) => {
  const systemScheme = useColorScheme();
  const theme = useSettingsStore((s) => s.settings.theme);
  const isDark =
    theme === 'dark' || (theme === 'system' && systemScheme === 'dark');
  const palette = isDark ? Colors.dark : Colors.light;

  const textColor = color
    ? color
    : tertiary
    ? palette.textTertiary
    : secondary
    ? palette.textSecondary
    : palette.text;

  return (
    <Text
      style={[Typography[variant], { color: textColor }, style]}
      {...props}
    />
  );
};
