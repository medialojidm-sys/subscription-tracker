import React, { useState, useMemo } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useTheme } from '@/components/useTheme';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { Spacing, Radius } from '@/constants/theme';
import { CATEGORIES } from '@/constants/categories';
import { formatCurrency } from '@/utils/currency';
import { getMonthlyCost } from '@/utils/dateHelpers';
import { parseISO } from 'date-fns';
import { SubscriptionStatus } from '@/types';

type SortOption = 'name' | 'cost' | 'renewal';
type FilterStatus = SubscriptionStatus | 'all';

export default function SubscriptionsScreen() {
  const { palette } = useTheme();
  const subscriptions = useSubscriptionStore((s) => s.subscriptions);
  const deleteSubscription = useSubscriptionStore((s) => s.deleteSubscription);
  const settings = useSettingsStore((s) => s.settings);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('renewal');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let result = [...subscriptions];

    if (search.trim()) {
      result = result.filter((s) =>
        s.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (filterStatus !== 'all') {
      result = result.filter((s) => s.status === filterStatus);
    }

    if (filterCategory !== 'all') {
      result = result.filter((s) => s.category === filterCategory);
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'cost':
          return getMonthlyCost(b) - getMonthlyCost(a);
        case 'renewal':
          return (
            parseISO(a.nextRenewal).getTime() -
            parseISO(b.nextRenewal).getTime()
          );
      }
    });

    return result;
  }, [subscriptions, search, sortBy, filterStatus, filterCategory]);

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Delete Subscription',
      `Are you sure you want to delete "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteSubscription(id),
        },
      ]
    );
  };

  const totalMonthlyByCurrency = useMemo(() => {
    const map: Record<string, number> = {};
    filtered.forEach((s) => {
      if (s.status !== 'paused') {
        map[s.currency] = (map[s.currency] ?? 0) + getMonthlyCost(s);
      }
    });
    return Object.entries(map)
      .map(([curr, total]) => `${formatCurrency(total, curr)}/mo`)
      .join(' + ');
  }, [filtered]);

  const usedCategories = useMemo(() => {
    const ids = new Set(subscriptions.map((s) => s.category));
    return CATEGORIES.filter((c) => ids.has(c.id));
  }, [subscriptions]);

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        {/* Header */}
        <View
          style={[
            styles.header,
            { borderBottomColor: palette.border },
          ]}
        >
          <ThemedText variant="headingLarge">Subscriptions</ThemedText>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setShowFilters(!showFilters)}
              style={[
                styles.filterBtn,
                {
                  backgroundColor: showFilters
                    ? palette.primaryLight
                    : palette.surfaceSecondary,
                  borderColor: showFilters ? palette.primary : 'transparent',
                },
              ]}
            >
              <Ionicons
                name="options-outline"
                size={18}
                color={showFilters ? palette.primary : palette.textSecondary}
              />
            </Pressable>
            <Pressable
              onPress={() => router.push('/add')}
              style={[styles.addBtn, { backgroundColor: palette.primary }]}
            >
              <Ionicons name="add" size={20} color="#fff" />
            </Pressable>
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: palette.surfaceSecondary,
                borderColor: palette.border,
              },
            ]}
          >
            <Ionicons
              name="search-outline"
              size={18}
              color={palette.textSecondary}
            />
            <TextInput
              style={[styles.searchInput, { color: palette.text }]}
              placeholder="Search subscriptions..."
              placeholderTextColor={palette.textTertiary}
              value={search}
              onChangeText={setSearch}
              clearButtonMode="while-editing"
            />
            {search.length > 0 && (
              <Pressable onPress={() => setSearch('')}>
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={palette.textTertiary}
                />
              </Pressable>
            )}
          </View>
        </View>

        {/* Filters */}
        {showFilters && (
          <View
            style={[
              styles.filtersPanel,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            {/* Sort */}
            <ThemedText variant="labelMedium" secondary style={styles.filterLabel}>
              SORT BY
            </ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {(['renewal', 'name', 'cost'] as SortOption[]).map((opt) => (
                  <Pressable
                    key={opt}
                    onPress={() => setSortBy(opt)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor:
                          sortBy === opt
                            ? palette.primary
                            : palette.surfaceSecondary,
                        borderColor:
                          sortBy === opt ? palette.primary : palette.border,
                      },
                    ]}
                  >
                    <ThemedText
                      variant="labelMedium"
                      color={sortBy === opt ? '#fff' : palette.textSecondary}
                    >
                      {opt === 'renewal'
                        ? 'Next Renewal'
                        : opt.charAt(0).toUpperCase() + opt.slice(1)}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            {/* Status filter */}
            <ThemedText variant="labelMedium" secondary style={styles.filterLabel}>
              STATUS
            </ThemedText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {(['all', 'active', 'paused', 'trial'] as FilterStatus[]).map(
                  (opt) => (
                    <Pressable
                      key={opt}
                      onPress={() => setFilterStatus(opt)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor:
                            filterStatus === opt
                              ? palette.primary
                              : palette.surfaceSecondary,
                          borderColor:
                            filterStatus === opt
                              ? palette.primary
                              : palette.border,
                        },
                      ]}
                    >
                      <ThemedText
                        variant="labelMedium"
                        color={
                          filterStatus === opt ? '#fff' : palette.textSecondary
                        }
                      >
                        {opt.charAt(0).toUpperCase() + opt.slice(1)}
                      </ThemedText>
                    </Pressable>
                  )
                )}
              </View>
            </ScrollView>

            {/* Category filter */}
            {usedCategories.length > 0 && (
              <>
                <ThemedText
                  variant="labelMedium"
                  secondary
                  style={styles.filterLabel}
                >
                  CATEGORY
                </ThemedText>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chipRow}>
                    <Pressable
                      onPress={() => setFilterCategory('all')}
                      style={[
                        styles.chip,
                        {
                          backgroundColor:
                            filterCategory === 'all'
                              ? palette.primary
                              : palette.surfaceSecondary,
                          borderColor:
                            filterCategory === 'all'
                              ? palette.primary
                              : palette.border,
                        },
                      ]}
                    >
                      <ThemedText
                        variant="labelMedium"
                        color={
                          filterCategory === 'all'
                            ? '#fff'
                            : palette.textSecondary
                        }
                      >
                        All
                      </ThemedText>
                    </Pressable>
                    {usedCategories.map((cat) => (
                      <Pressable
                        key={cat.id}
                        onPress={() => setFilterCategory(cat.id)}
                        style={[
                          styles.chip,
                          {
                            backgroundColor:
                              filterCategory === cat.id
                                ? cat.color
                                : palette.surfaceSecondary,
                            borderColor:
                              filterCategory === cat.id
                                ? cat.color
                                : palette.border,
                          },
                        ]}
                      >
                        <ThemedText
                          variant="labelMedium"
                          color={
                            filterCategory === cat.id
                              ? '#fff'
                              : palette.textSecondary
                          }
                        >
                          {cat.label}
                        </ThemedText>
                      </Pressable>
                    ))}
                  </View>
                </ScrollView>
              </>
            )}
          </View>
        )}

        {/* Summary */}
        {filtered.length > 0 && (
          <View style={[styles.summary, { borderBottomColor: palette.border }]}>
            <ThemedText variant="bodySmall" secondary>
              {filtered.length} subscription{filtered.length !== 1 ? 's' : ''}
            </ThemedText>
            <ThemedText variant="labelMedium" color={palette.primary}>
              ~{totalMonthlyByCurrency}
            </ThemedText>
          </View>
        )}

        {/* List */}
        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {filtered.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons
                name="search-outline"
                size={40}
                color={palette.textTertiary}
              />
              <ThemedText variant="headingSmall" secondary>
                No subscriptions found
              </ThemedText>
              <ThemedText variant="bodySmall" tertiary style={{ textAlign: 'center' }}>
                {search
                  ? `No results for "${search}"`
                  : 'Add your first subscription to get started'}
              </ThemedText>
              {!search && (
                <Pressable
                  onPress={() => router.push('/add')}
                  style={[styles.emptyBtn, { backgroundColor: palette.primary }]}
                >
                  <ThemedText variant="labelLarge" color="#fff">
                    Add subscription
                  </ThemedText>
                </Pressable>
              )}
            </View>
          ) : (
            filtered.map((sub) => (
              <SubscriptionCard
                key={sub.id}
                subscription={sub}
                defaultCurrency={settings.currency}
                onPress={() => router.push(`/subscription/${sub.id}`)}
              />
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  filterBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    height: 44,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  filtersPanel: {
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  filterLabel: {
    marginTop: Spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
  },
  list: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  emptyState: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingTop: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
  },
  emptyBtn: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    marginTop: Spacing.sm,
  },
});
