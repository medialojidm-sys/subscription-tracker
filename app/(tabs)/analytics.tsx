import React, { useMemo } from 'react';
import { View, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PieChart, BarChart } from 'react-native-gifted-charts';
import { useSubscriptionStore, CurrencyTotal } from '@/store/subscriptionStore';
import { useSettingsStore } from '@/store/settingsStore';
import { CurrencyTotalDisplay } from '@/components/CurrencyTotal';
import { useTheme } from '@/components/useTheme';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { CategoryBadge } from '@/components/CategoryBadge';
import { Spacing, Radius, Shadow } from '@/constants/theme';
import { formatCurrency } from '@/utils/currency';
import { getMonthlyCost, getMonthlySpendHistory } from '@/utils/dateHelpers';
import { getCategoryById, CATEGORIES } from '@/constants/categories';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - Spacing.lg * 2 - Spacing.lg * 2;

export default function AnalyticsScreen() {
  const { palette, isDark } = useTheme();
  const subscriptions = useSubscriptionStore((s) => s.subscriptions);
  const getMonthlyCostByCurrency = useSubscriptionStore((s) => s.getMonthlyCostByCurrency);
  const settings = useSettingsStore((s) => s.settings);

  const activeSubscriptions = useMemo(
    () => subscriptions.filter((s) => s.status !== 'paused'),
    [subscriptions]
  );

  const monthlyByCurrency = getMonthlyCostByCurrency();

  const spendByCategory = useMemo(() => {
    const map: Record<string, { total: number; currency: string }> = {};
    activeSubscriptions.forEach((s) => {
      const key = `${s.category}__${s.currency}`;
      if (!map[key]) {
        map[key] = { total: 0, currency: s.currency };
      }
      map[key].total += getMonthlyCost(s);
    });

    const aggregated: Record<string, { total: number; currency: string }> = {};
    activeSubscriptions.forEach((s) => {
      if (!aggregated[s.category]) {
        aggregated[s.category] = { total: 0, currency: s.currency };
      }
      aggregated[s.category].total += getMonthlyCost(s);
    });

    return Object.entries(aggregated)
      .map(([id, { total, currency }]) => ({ id, total, currency }))
      .sort((a, b) => b.total - a.total);
  }, [activeSubscriptions]);

  const pieData = useMemo(
    () =>
      spendByCategory.map(({ id, total, currency }) => {
        const cat = getCategoryById(id);
        return {
          value: parseFloat(total.toFixed(2)),
          color: cat.color,
          label: cat.label,
          categoryId: id,
          currency,
        };
      }),
    [spendByCategory]
  );

  const monthlyHistory = useMemo(
    () => getMonthlySpendHistory(subscriptions),
    [subscriptions]
  );

  const barData = useMemo(
    () =>
      monthlyHistory.map((m, i) => ({
        value: m.total,
        label: m.month,
        frontColor: i === monthlyHistory.length - 1 ? palette.primary : palette.primary + '66',
        topLabelComponent: () =>
          i === monthlyHistory.length - 1 ? (
            <ThemedText variant="caption" color={palette.primary} style={{ marginBottom: 2 }}>
              {formatCurrency(m.total, settings.currency, true)}
            </ThemedText>
          ) : null,
      })),
    [monthlyHistory, palette, settings.currency]
  );

  const top3 = useMemo(
    () =>
      [...activeSubscriptions]
        .sort((a, b) => getMonthlyCost(b) - getMonthlyCost(a))
        .slice(0, 3),
    [activeSubscriptions]
  );

  if (subscriptions.length === 0) {
    return (
      <ThemedView style={styles.empty}>
        <SafeAreaView edges={['top']}>
          <View style={styles.emptyContent}>
            <View
              style={[styles.emptyIcon, { backgroundColor: palette.primaryLight }]}
            >
              <ThemedText style={{ fontSize: 40 }}>📊</ThemedText>
            </View>
            <ThemedText variant="headingMedium">No data yet</ThemedText>
            <ThemedText
              variant="bodyMedium"
              secondary
              style={{ textAlign: 'center' }}
            >
              Add subscriptions to see your spending analytics here.
            </ThemedText>
          </View>
        </SafeAreaView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <ThemedText variant="headingLarge" style={styles.title}>
            Analytics
          </ThemedText>

          {/* Summary Cards */}
          <View style={styles.summaryRow}>
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
                Shadow.sm,
              ]}
            >
              <ThemedText variant="bodySmall" secondary>
                Monthly Total
              </ThemedText>
              <CurrencyTotalDisplay
                totals={monthlyByCurrency}
                color={palette.primary}
                variant="headingLarge"
              />
              <ThemedText variant="caption" tertiary>
                {activeSubscriptions.length} active
              </ThemedText>
            </View>
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
                Shadow.sm,
              ]}
            >
              <ThemedText variant="bodySmall" secondary>
                Yearly Projection
              </ThemedText>
              <CurrencyTotalDisplay
                totals={monthlyByCurrency}
                multiplier={12}
                compact
                color="#10B981"
                variant="headingLarge"
              />
              <ThemedText variant="caption" tertiary>
                per year
              </ThemedText>
            </View>
          </View>

          {/* Donut Chart */}
          {pieData.length > 0 && (
            <View
              style={[
                styles.card,
                { backgroundColor: palette.surface, borderColor: palette.border },
                Shadow.sm,
              ]}
            >
              <ThemedText variant="headingSmall" style={styles.cardTitle}>
                Spending by Category
              </ThemedText>
              <View style={styles.pieContainer}>
                <PieChart
                  data={pieData}
                  donut
                  radius={90}
                  innerRadius={56}
                  centerLabelComponent={() => (
                    <View style={styles.pieCenter}>
                      <CurrencyTotalDisplay
                        totals={monthlyByCurrency}
                        compact
                        color={palette.primary}
                        variant="headingSmall"
                      />
                      <ThemedText variant="caption" secondary>
                        /mo
                      </ThemedText>
                    </View>
                  )}
                  showText={false}
                />
              </View>
              <View style={styles.legendGrid}>
                {pieData.map((item) => (
                  <View key={item.categoryId} style={styles.legendItem}>
                    <View
                      style={[styles.legendDot, { backgroundColor: item.color }]}
                    />
                    <View style={styles.legendText}>
                      <ThemedText variant="labelMedium" numberOfLines={1}>
                        {item.label}
                      </ThemedText>
                      <ThemedText variant="caption" color={item.color}>
                        {formatCurrency(item.value, item.currency)}/mo
                      </ThemedText>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Bar Chart */}
          <View
            style={[
              styles.card,
              { backgroundColor: palette.surface, borderColor: palette.border },
              Shadow.sm,
            ]}
          >
            <ThemedText variant="headingSmall" style={styles.cardTitle}>
              Monthly Spend (Last 6 Months)
            </ThemedText>
            <BarChart
              data={barData}
              width={CHART_WIDTH - Spacing.lg * 2}
              height={160}
              barWidth={36}
              spacing={12}
              roundedTop
              hideRules
              hideYAxisText
              xAxisColor={palette.border}
              xAxisLabelTextStyle={{
                color: palette.textSecondary,
                fontSize: 11,
              }}
              noOfSections={4}
              yAxisTextStyle={{ color: palette.textTertiary, fontSize: 10 }}
              yAxisColor="transparent"
              backgroundColor="transparent"
            />
          </View>

          {/* Top 3 */}
          {top3.length > 0 && (
            <View
              style={[
                styles.card,
                { backgroundColor: palette.surface, borderColor: palette.border },
                Shadow.sm,
              ]}
            >
              <ThemedText variant="headingSmall" style={styles.cardTitle}>
                Top Subscriptions
              </ThemedText>
              {top3.map((sub, idx) => (
                <View
                  key={sub.id}
                  style={[
                    styles.topItem,
                    idx < top3.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: palette.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.topRank,
                      { backgroundColor: idx === 0 ? '#F59E0B22' : palette.surfaceSecondary },
                    ]}
                  >
                    <ThemedText
                      variant="labelLarge"
                      color={idx === 0 ? '#F59E0B' : palette.textSecondary}
                    >
                      #{idx + 1}
                    </ThemedText>
                  </View>
                  <View
                    style={[styles.topColorBar, { backgroundColor: sub.color }]}
                  />
                  <View style={styles.topInfo}>
                    <ThemedText variant="labelLarge" numberOfLines={1}>
                      {sub.name}
                    </ThemedText>
                    <ThemedText variant="bodySmall" secondary>
                      {getCategoryById(sub.category).label}
                    </ThemedText>
                  </View>
                  <View style={styles.topCost}>
                    <ThemedText variant="labelLarge" color={sub.color}>
                      {formatCurrency(getMonthlyCost(sub), sub.currency)}
                    </ThemedText>
                    <ThemedText variant="caption" tertiary>
                      /mo
                    </ThemedText>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Budget vs Spend */}
          {settings.monthlyBudget && settings.monthlyBudget > 0 && (() => {
            const budgetCurrencyTotal = monthlyByCurrency.find(t => t.currency === settings.currency)?.total ?? 0;
            return (
            <View
              style={[
                styles.card,
                { backgroundColor: palette.surface, borderColor: palette.border },
                Shadow.sm,
              ]}
            >
              <ThemedText variant="headingSmall" style={styles.cardTitle}>
                Budget Overview ({settings.currency})
              </ThemedText>
              <View style={styles.budgetInsight}>
                <View
                  style={[
                    styles.budgetStat,
                    { backgroundColor: palette.primaryLight },
                  ]}
                >
                  <ThemedText variant="caption" color={palette.primary}>
                    SPENT
                  </ThemedText>
                  <ThemedText variant="headingMedium" color={palette.primary}>
                    {formatCurrency(budgetCurrencyTotal, settings.currency, true)}
                  </ThemedText>
                </View>
                <View
                  style={[
                    styles.budgetStat,
                    {
                      backgroundColor:
                        budgetCurrencyTotal > settings.monthlyBudget
                          ? palette.dangerLight
                          : palette.successLight,
                    },
                  ]}
                >
                  <ThemedText
                    variant="caption"
                    color={
                      budgetCurrencyTotal > settings.monthlyBudget
                        ? palette.danger
                        : palette.success
                    }
                  >
                    {budgetCurrencyTotal > settings.monthlyBudget ? 'OVER' : 'REMAINING'}
                  </ThemedText>
                  <ThemedText
                    variant="headingMedium"
                    color={
                      budgetCurrencyTotal > settings.monthlyBudget
                        ? palette.danger
                        : palette.success
                    }
                  >
                    {formatCurrency(
                      Math.abs(settings.monthlyBudget - budgetCurrencyTotal),
                      settings.currency,
                      true
                    )}
                  </ThemedText>
                </View>
              </View>
            </View>
            );
          })()}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  empty: { flex: 1 },
  emptyContent: {
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.xl,
    paddingTop: Spacing.xxxl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  title: {
    paddingTop: Spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  summaryCard: {
    flex: 1,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  cardTitle: {
    marginBottom: Spacing.xs,
  },
  pieContainer: {
    alignItems: 'center',
  },
  pieCenter: {
    alignItems: 'center',
  },
  legendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    width: '45%',
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: Radius.full,
    marginTop: 3,
    flexShrink: 0,
  },
  legendText: {
    flex: 1,
    gap: 1,
  },
  topItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
  topRank: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topColorBar: {
    width: 4,
    height: 36,
    borderRadius: Radius.full,
  },
  topInfo: {
    flex: 1,
    gap: 2,
  },
  topCost: {
    alignItems: 'flex-end',
    gap: 1,
  },
  budgetInsight: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  budgetStat: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: Radius.md,
    gap: Spacing.xs,
    alignItems: 'center',
  },
});
