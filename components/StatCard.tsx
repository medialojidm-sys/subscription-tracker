import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from './ThemedText';
import { useTheme } from './useTheme';
import { Spacing, Radius, Shadow } from '@/constants/theme';

type Props = {
  title: string;
  value?: string;
  subtitle?: string;
  icon: string;
  accentColor?: string;
  fullWidth?: boolean;
  children?: React.ReactNode;
};

export const StatCard: React.FC<Props> = ({
  title,
  value,
  subtitle,
  icon,
  accentColor,
  fullWidth = false,
  children,
}) => {
  const { palette } = useTheme();
  const color = accentColor ?? palette.primary;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          flex: fullWidth ? undefined : 1,
          width: fullWidth ? '100%' : undefined,
        },
        Shadow.sm,
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: color + '18' }]}>
        <Ionicons name={icon as any} size={20} color={color} />
      </View>
      <ThemedText variant="bodySmall" secondary style={styles.title}>
        {title}
      </ThemedText>
      {children ? (
        children
      ) : value ? (
        <ThemedText variant="displayMedium" color={color}>
          {value}
        </ThemedText>
      ) : null}
      {subtitle && (
        <ThemedText variant="caption" tertiary>
          {subtitle}
        </ThemedText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
