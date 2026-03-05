import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { ThemedText } from './ThemedText';
import { useTheme } from './useTheme';
import { Spacing, Radius } from '@/constants/theme';
import { formatCurrency } from '@/utils/currency';

type Props = {
  spent: number;
  budget: number;
  currency: string;
};

export const BudgetBar: React.FC<Props> = ({ spent, budget, currency }) => {
  const { palette } = useTheme();
  const progress = Math.min(spent / budget, 1);
  const percentage = Math.round(progress * 100);

  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: progress,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const barColor =
    percentage >= 90
      ? palette.danger
      : percentage >= 70
      ? palette.warning
      : palette.primary;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}
    >
      <View style={styles.header}>
        <ThemedText variant="labelLarge">Monthly Budget</ThemedText>
        <ThemedText variant="labelLarge" color={barColor}>
          {percentage}%
        </ThemedText>
      </View>
      <View
        style={[
          styles.track,
          { backgroundColor: palette.surfaceSecondary },
        ]}
      >
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: barColor,
              width: anim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      <View style={styles.footer}>
        <ThemedText variant="bodySmall" secondary>
          {formatCurrency(spent, currency)} spent
        </ThemedText>
        <ThemedText variant="bodySmall" secondary>
          {formatCurrency(budget, currency)} limit
        </ThemedText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  track: {
    height: 8,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.full,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
