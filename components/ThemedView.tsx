import React from 'react';
import { View, ViewProps, useColorScheme } from 'react-native';
import { Colors } from '@/constants/theme';
import { useSettingsStore } from '@/store/settingsStore';

type Props = ViewProps & {
  variant?: 'background' | 'surface' | 'surfaceSecondary';
};

export const ThemedView: React.FC<Props> = ({
  style,
  variant = 'background',
  ...props
}) => {
  const systemScheme = useColorScheme();
  const theme = useSettingsStore((s) => s.settings.theme);
  const isDark =
    theme === 'dark' || (theme === 'system' && systemScheme === 'dark');
  const palette = isDark ? Colors.dark : Colors.light;

  return (
    <View
      style={[{ backgroundColor: palette[variant] }, style]}
      {...props}
    />
  );
};
