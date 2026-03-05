import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useTheme } from '@/components/useTheme';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { StatCard } from '@/components/StatCard';
import { BudgetBar } from '@/components/BudgetBar';
import { RenewalItem } from '@/components/RenewalItem';
import { CurrencyTotalDisplay } from '@/components/CurrencyTotal';
import { Spacing, Radius } from '@/constants/theme';
import { formatCurrency } from '@/utils/currency';
import { getUpcomingRenewals, getMonthlyCost } from '@/utils/dateHelpers';
import { format } from 'date-fns';

export default function DashboardScreen() {
  const { palette } = useTheme();
  const [refreshing, setRefreshing] = React.useState(false);

  const subscriptions = useSubscriptionStore((s) => s.subscriptions);
  const getTotalMonthlyCost = useSubscriptionStore((s) => s.getTotalMonthlyCost);
  const getMonthlyCostByCurrency = useSubscriptionStore((s) => s.getMonthlyCostByCurrency);
  const loadSubscriptions = useSubscriptionStore((s) => s.loadSubscriptions);
  const settings = useSettingsStore((s) => s.settings);

  const monthlyCost = getTotalMonthlyCost();
  const monthlyByCurrency = getMonthlyCostByCurrency();
  const upcomingRenewals = getUpcomingRenewals(subscriptions, 7);
  const activeCount = subscriptions.filter((s) => s.status === 'active').length;
  const trialCount = subscriptions.filter((s) => s.status === 'trial').length;

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSubscriptions();
    setRefreshing(false);
  };

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={palette.primary}
            />
          }
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <ThemedText variant="bodyMedium" secondary>
                {greeting()}
              </ThemedText>
              <ThemedText variant="headingLarge">
                {format(new Date(), 'MMMM yyyy')}
              </ThemedText>
            </View>
            <Pressable
              onPress={() => router.push('/add')}
              style={[styles.addBtn, { backgroundColor: palette.primary }]}
            >
              <Ionicons name="add" size={22} color="#fff" />
            </Pressable>
          </View>

          {/* Spend Cards */}
          <View style={styles.statsRow}>
            <StatCard
              title="Monthly"
              icon="calendar-outline"
              accentColor={palette.primary}
              subtitle={`${activeCount} active`}
            >
              <CurrencyTotalDisplay
                totals={monthlyByCurrency}
                color={palette.primary}
                variant="displayMedium"
              />
            </StatCard>
            <StatCard
              title="Yearly"
              icon="trending-up-outline"
              accentColor="#10B981"
              subtitle={`${trialCount > 0 ? trialCount + ' trials' : 'total'}`}
            >
              <CurrencyTotalDisplay
                totals={monthlyByCurrency}
                multiplier={12}
                compact
                color="#10B981"
                variant="displayMedium"
              />
            </StatCard>
          </View>

          {/* Budget Bar */}
          {settings.monthlyBudget && settings.monthlyBudget > 0 ? (
            <BudgetBar
              spent={monthlyByCurrency.find(t => t.currency === settings.currency)?.total ?? monthlyCost}
              budget={settings.monthlyBudget}
              currency={settings.currency}
            />
          ) : (
            <Pressable
              onPress={() => router.push('/settings')}
              style={[
                styles.budgetPrompt,
                {
                  backgroundColor: palette.primaryLight,
                  borderColor: palette.primary + '40',
                },
              ]}
            >
              <Ionicons
                name="wallet-outline"
                size={20}
                color={palette.primary}
              />
              <View style={styles.budgetPromptText}>
                <ThemedText variant="labelLarge" color={palette.primary}>
                  Set a monthly budget
                </ThemedText>
                <ThemedText variant="bodySmall" color={palette.primary + 'AA'}>
                  Track your spending against a limit
                </ThemedText>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={palette.primary}
              />
            </Pressable>
          )}

          {/* Upcoming Renewals */}
          <View
            style={[
              styles.section,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <View style={styles.sectionHeader}>
              <ThemedText variant="headingSmall">Upcoming Renewals</ThemedText>
              <Pressable onPress={() => router.push('/subscriptions')}>
                <ThemedText variant="labelMedium" color={palette.primary}>
                  See all
                </ThemedText>
              </Pressable>
            </View>

            {upcomingRenewals.length === 0 ? (
              <View style={styles.emptyRenewals}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={32}
                  color={palette.success}
                />
                <ThemedText variant="bodyMedium" secondary>
                  No renewals in the next 7 days
                </ThemedText>
              </View>
            ) : (
              upcomingRenewals.map((sub, idx) => (
                <React.Fragment key={sub.id}>
                  <RenewalItem
                    subscription={sub}
                    defaultCurrency={settings.currency}
                    onPress={() => router.push(`/subscription/${sub.id}`)}
                  />
                  {idx < upcomingRenewals.length - 1 && (
                    <View
                      style={[
                        styles.divider,
                        { backgroundColor: palette.border },
                      ]}
                    />
                  )}
                </React.Fragment>
              ))
            )}
          </View>

          {/* Empty state */}
          {subscriptions.length === 0 && (
            <View style={styles.emptyState}>
              <View
                style={[
                  styles.emptyIcon,
                  { backgroundColor: palette.primaryLight },
                ]}
              >
                <Ionicons
                  name="receipt-outline"
                  size={36}
                  color={palette.primary}
                />
              </View>
              <ThemedText variant="headingMedium">
                No subscriptions yet
              </ThemedText>
              <ThemedText variant="bodyMedium" secondary style={styles.emptySubtext}>
                Start tracking your subscriptions to see your spending at a
                glance.
              </ThemedText>
              <Pressable
                onPress={() => router.push('/add')}
                style={[
                  styles.emptyBtn,
                  { backgroundColor: palette.primary },
                ]}
              >
                <ThemedText variant="labelLarge" color="#fff">
                  Add your first subscription
                </ThemedText>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: Spacing.sm,
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  budgetPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  budgetPromptText: {
    flex: 1,
    gap: 2,
  },
  section: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  emptyRenewals: {
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.xl,
  },
  divider: {
    height: 1,
    marginHorizontal: -Spacing.lg,
  },
  emptyState: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingTop: Spacing.xl,
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  emptySubtext: {
    textAlign: 'center',
    lineHeight: 22,
  },
  emptyBtn: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    marginTop: Spacing.sm,
  },
});
