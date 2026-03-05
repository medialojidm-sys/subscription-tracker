import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Subscription } from '@/types';
import { ThemedText } from './ThemedText';
import { CategoryBadge } from './CategoryBadge';
import { useTheme } from './useTheme';
import { Spacing, Radius, Shadow } from '@/constants/theme';
import { formatCurrency } from '@/utils/currency';
import { formatRenewalCountdown, getMonthlyCost, getBillingCycleLabel } from '@/utils/dateHelpers';

type Props = {
  subscription: Subscription;
  onPress: () => void;
  defaultCurrency: string;
};

export const SubscriptionCard: React.FC<Props> = ({
  subscription,
  onPress,
  defaultCurrency,
}) => {
  const { palette } = useTheme();
  const daysLabel = formatRenewalCountdown(subscription.nextRenewal);
  const isUrgent = daysLabel === 'Today' || daysLabel === 'Tomorrow';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          opacity: pressed ? 0.95 : 1,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
        Shadow.sm,
      ]}
    >
      <View
        style={[styles.colorBar, { backgroundColor: subscription.color }]}
      />
      <View style={styles.content}>
        <View style={styles.left}>
          <CategoryBadge categoryId={subscription.category} size="md" />
          <View style={styles.info}>
            <ThemedText variant="headingSmall" numberOfLines={1}>
              {subscription.name}
            </ThemedText>
            <ThemedText variant="bodySmall" secondary>
              {getBillingCycleLabel(subscription.billingCycle, subscription.customDays)}
            </ThemedText>
          </View>
        </View>
        <View style={styles.right}>
          <ThemedText variant="headingSmall" color={subscription.color}>
            {formatCurrency(subscription.cost, subscription.currency)}
          </ThemedText>
          <View
            style={[
              styles.renewalBadge,
              {
                backgroundColor: isUrgent
                  ? palette.warningLight
                  : palette.surfaceSecondary,
              },
            ]}
          >
            <ThemedText
              variant="labelSmall"
              color={isUrgent ? palette.warning : palette.textSecondary}
            >
              {daysLabel}
            </ThemedText>
          </View>
        </View>
      </View>
      {subscription.status === 'paused' && (
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: palette.surfaceSecondary },
          ]}
        >
          <Ionicons
            name="pause-circle"
            size={12}
            color={palette.textSecondary}
          />
          <ThemedText variant="labelSmall" secondary>
            Paused
          </ThemedText>
        </View>
      )}
      {subscription.status === 'trial' && (
        <View
          style={[styles.statusBadge, { backgroundColor: palette.primaryLight }]}
        >
          <Ionicons name="time-outline" size={12} color={palette.primary} />
          <ThemedText variant="labelSmall" color={palette.primary}>
            Trial
          </ThemedText>
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  colorBar: {
    width: 4,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: Spacing.xs,
  },
  renewalBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  statusBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
});
