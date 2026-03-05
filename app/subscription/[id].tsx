import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
} from 'react-native';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { safeGoBack } from '@/utils/navigation';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useTheme } from '@/components/useTheme';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Spacing, Radius, Shadow } from '@/constants/theme';
import { formatCurrency } from '@/utils/currency';
import {
  formatRenewalDate,
  getDaysUntilRenewal,
  getMonthlyCost,
  getYearlyCost,
  getBillingCycleLabel,
} from '@/utils/dateHelpers';
import { getCategoryById } from '@/constants/categories';

export default function SubscriptionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { palette } = useTheme();

  const subscription = useSubscriptionStore((s) =>
    s.subscriptions.find((sub) => sub.id === id)
  );
  const deleteSubscription = useSubscriptionStore((s) => s.deleteSubscription);
  const updateSubscription = useSubscriptionStore((s) => s.updateSubscription);
  const settings = useSettingsStore((s) => s.settings);

  if (!subscription) {
    return (
      <ThemedView style={styles.notFound}>
        <Ionicons name="alert-circle-outline" size={48} color={palette.textTertiary} />
        <ThemedText variant="headingMedium" secondary>
          Subscription not found
        </ThemedText>
        <Pressable onPress={safeGoBack}>
          <ThemedText variant="labelLarge" color={palette.primary}>
            Go back
          </ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  const daysLeft = getDaysUntilRenewal(subscription.nextRenewal);
  const monthlyCost = getMonthlyCost(subscription);
  const yearlyCost = getYearlyCost(subscription);
  const category = getCategoryById(subscription.category);

  const handleDelete = () => {
    Alert.alert(
      'Delete Subscription',
      `Are you sure you want to delete "${subscription.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteSubscription(subscription.id);
            safeGoBack();
          },
        },
      ]
    );
  };

  const handleTogglePause = async () => {
    const newStatus = subscription.status === 'paused' ? 'active' : 'paused';
    await updateSubscription(subscription.id, { status: newStatus });
  };

  const infoRow = (icon: string, label: string, value: string, valueColor?: string) => (
    <View
      style={[styles.infoRow, { borderBottomColor: palette.border }]}
    >
      <View style={[styles.infoIcon, { backgroundColor: palette.surfaceSecondary }]}>
        <Ionicons name={icon as any} size={16} color={palette.textSecondary} />
      </View>
      <ThemedText variant="bodyMedium" secondary style={styles.infoLabel}>
        {label}
      </ThemedText>
      <ThemedText variant="labelLarge" color={valueColor}>
        {value}
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.root}>
      <Stack.Screen
        options={{
          title: subscription.name,
          headerRight: () => (
            <Pressable
              onPress={() => router.push(`/subscription/edit/${subscription.id}`)}
              style={styles.editBtn}
            >
              <ThemedText variant="labelLarge" color={palette.primary}>
                Edit
              </ThemedText>
            </Pressable>
          ),
        }}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Card */}
        <View
          style={[
            styles.hero,
            { backgroundColor: subscription.color + '15', borderColor: subscription.color + '30' },
          ]}
        >
          <View
            style={[styles.heroIcon, { backgroundColor: subscription.color + '25' }]}
          >
            <Ionicons name={category.icon as any} size={32} color={subscription.color} />
          </View>
          <ThemedText variant="displayMedium">{subscription.name}</ThemedText>
          <View
            style={[
              styles.statusChip,
              {
                backgroundColor:
                  subscription.status === 'active'
                    ? palette.successLight
                    : subscription.status === 'paused'
                    ? palette.surfaceSecondary
                    : palette.primaryLight,
              },
            ]}
          >
            <Ionicons
              name={
                subscription.status === 'active'
                  ? 'checkmark-circle'
                  : subscription.status === 'paused'
                  ? 'pause-circle'
                  : 'time'
              }
              size={14}
              color={
                subscription.status === 'active'
                  ? palette.success
                  : subscription.status === 'paused'
                  ? palette.textSecondary
                  : palette.primary
              }
            />
            <ThemedText
              variant="labelMedium"
              color={
                subscription.status === 'active'
                  ? palette.success
                  : subscription.status === 'paused'
                  ? palette.textSecondary
                  : palette.primary
              }
            >
              {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
            </ThemedText>
          </View>
        </View>

        {/* Cost Summary */}
        <View style={styles.costRow}>
          <View
            style={[
              styles.costCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
              Shadow.sm,
            ]}
          >
            <ThemedText variant="bodySmall" secondary>
              Per billing cycle
            </ThemedText>
            <ThemedText variant="displayMedium" color={subscription.color}>
              {formatCurrency(subscription.cost, subscription.currency)}
            </ThemedText>
            <ThemedText variant="caption" tertiary>
              {getBillingCycleLabel(subscription.billingCycle, subscription.customDays)}
            </ThemedText>
          </View>
          <View style={styles.costSide}>
            <View
              style={[
                styles.costMini,
                { backgroundColor: palette.surface, borderColor: palette.border },
                Shadow.sm,
              ]}
            >
              <ThemedText variant="bodySmall" secondary>
                Monthly
              </ThemedText>
              <ThemedText variant="headingSmall">
                {formatCurrency(monthlyCost, subscription.currency)}
              </ThemedText>
            </View>
            <View
              style={[
                styles.costMini,
                { backgroundColor: palette.surface, borderColor: palette.border },
                Shadow.sm,
              ]}
            >
              <ThemedText variant="bodySmall" secondary>
                Yearly
              </ThemedText>
              <ThemedText variant="headingSmall">
                {formatCurrency(yearlyCost, subscription.currency)}
              </ThemedText>
            </View>
          </View>
        </View>

        {/* Renewal Countdown */}
        <View
          style={[
            styles.renewalCard,
            {
              backgroundColor:
                daysLeft <= 1
                  ? palette.dangerLight
                  : daysLeft <= 3
                  ? palette.warningLight
                  : palette.primaryLight,
              borderColor:
                daysLeft <= 1
                  ? palette.danger + '40'
                  : daysLeft <= 3
                  ? palette.warning + '40'
                  : palette.primary + '40',
            },
          ]}
        >
          <Ionicons
            name="calendar"
            size={24}
            color={
              daysLeft <= 1
                ? palette.danger
                : daysLeft <= 3
                ? palette.warning
                : palette.primary
            }
          />
          <View style={styles.renewalText}>
            <ThemedText variant="headingSmall">
              Next renewal: {formatRenewalDate(subscription.nextRenewal)}
            </ThemedText>
            <ThemedText
              variant="bodyMedium"
              color={
                daysLeft <= 1
                  ? palette.danger
                  : daysLeft <= 3
                  ? palette.warning
                  : palette.primary
              }
            >
              {daysLeft === 0
                ? 'Renews today!'
                : daysLeft === 1
                ? 'Renews tomorrow'
                : `In ${daysLeft} days`}
            </ThemedText>
          </View>
        </View>

        {/* Details */}
        <View
          style={[
            styles.detailsCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
            Shadow.sm,
          ]}
        >
          {infoRow('pricetag-outline', 'Category', category.label)}
          {infoRow(
            'repeat-outline',
            'Billing Cycle',
            getBillingCycleLabel(subscription.billingCycle, subscription.customDays)
          )}
          {infoRow(
            'calendar-outline',
            'Start Date',
            formatRenewalDate(subscription.startDate)
          )}
          {subscription.status === 'trial' && subscription.trialEndDate &&
            infoRow(
              'time-outline',
              'Trial Ends',
              formatRenewalDate(subscription.trialEndDate),
              palette.warning
            )}
          {subscription.notes &&
            infoRow('document-text-outline', 'Notes', subscription.notes)}
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable
            onPress={handleTogglePause}
            style={[
              styles.actionBtn,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                flex: 1,
              },
              Shadow.sm,
            ]}
          >
            <Ionicons
              name={subscription.status === 'paused' ? 'play-circle-outline' : 'pause-circle-outline'}
              size={20}
              color={palette.textSecondary}
            />
            <ThemedText variant="labelLarge" secondary>
              {subscription.status === 'paused' ? 'Resume' : 'Pause'}
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={handleDelete}
            style={[
              styles.actionBtn,
              {
                backgroundColor: palette.dangerLight,
                borderColor: palette.danger + '40',
                flex: 1,
              },
            ]}
          >
            <Ionicons name="trash-outline" size={20} color={palette.danger} />
            <ThemedText variant="labelLarge" color={palette.danger}>
              Delete
            </ThemedText>
          </Pressable>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  editBtn: {
    paddingRight: Spacing.sm,
  },
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  hero: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  costRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  costCard: {
    flex: 1.5,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  costSide: {
    flex: 1,
    gap: Spacing.md,
  },
  costMini: {
    flex: 1,
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: Spacing.md,
    gap: 3,
  },
  renewalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  renewalText: {
    flex: 1,
    gap: 3,
  },
  detailsCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderBottomWidth: 1,
  },
  infoIcon: {
    width: 30,
    height: 30,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLabel: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
});
