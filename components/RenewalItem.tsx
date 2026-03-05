import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Subscription } from '@/types';
import { ThemedText } from './ThemedText';
import { useTheme } from './useTheme';
import { Spacing, Radius } from '@/constants/theme';
import { formatCurrency } from '@/utils/currency';
import { formatRenewalDate, getDaysUntilRenewal } from '@/utils/dateHelpers';

type Props = {
  subscription: Subscription;
  defaultCurrency: string;
  onPress: () => void;
};

export const RenewalItem: React.FC<Props> = ({
  subscription,
  defaultCurrency,
  onPress,
}) => {
  const { palette } = useTheme();
  const days = getDaysUntilRenewal(subscription.nextRenewal);
  const isToday = days === 0;
  const isTomorrow = days === 1;

  return (
    <Pressable onPress={onPress} style={styles.container}>
      <View
        style={[styles.dot, { backgroundColor: subscription.color }]}
      />
      <View style={styles.body}>
        <ThemedText variant="labelLarge" numberOfLines={1} style={styles.name}>
          {subscription.name}
        </ThemedText>
        <ThemedText variant="bodySmall" secondary>
          {formatRenewalDate(subscription.nextRenewal)}
        </ThemedText>
      </View>
      <View style={styles.right}>
        <ThemedText variant="labelLarge" color={subscription.color}>
          {formatCurrency(subscription.cost, subscription.currency)}
        </ThemedText>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: isToday
                ? palette.dangerLight
                : isTomorrow
                ? palette.warningLight
                : palette.primaryLight,
            },
          ]}
        >
          <ThemedText
            variant="labelSmall"
            color={
              isToday
                ? palette.danger
                : isTomorrow
                ? palette.warning
                : palette.primary
            }
          >
            {isToday ? 'Today' : isTomorrow ? 'Tomorrow' : `${days}d`}
          </ThemedText>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: Radius.full,
    flexShrink: 0,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  name: {
    flex: 1,
  },
  right: {
    alignItems: 'flex-end',
    gap: Spacing.xs,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
});
