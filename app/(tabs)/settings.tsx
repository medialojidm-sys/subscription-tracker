import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  TextInput,
  Modal,
  FlatList,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSettingsStore } from '@/store/settingsStore';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/components/useTheme';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Spacing, Radius, Shadow } from '@/constants/theme';
import { CURRENCIES } from '@/constants/categories';
import { exportSubscriptionsToCSV } from '@/utils/csvExport';
import { rescheduleAllNotifications, requestNotificationPermission } from '@/lib/notifications';

const NOTIFY_OPTIONS = [
  { value: 1, label: '1 day before' },
  { value: 3, label: '3 days before' },
  { value: 5, label: '5 days before' },
  { value: 7, label: '1 week before' },
];

type ThemeOption = 'light' | 'dark' | 'system';

export default function SettingsScreen() {
  const { palette } = useTheme();
  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const subscriptions = useSubscriptionStore((s) => s.subscriptions);
  const user = useAuthStore((s) => s.user);

  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [budgetInput, setBudgetInput] = useState(
    settings.monthlyBudget?.toString() ?? ''
  );
  const [exporting, setExporting] = useState(false);

  const handleThemeChange = (t: ThemeOption) => {
    updateSettings({ theme: t });
  };

  const handleBudgetSave = () => {
    const val = parseFloat(budgetInput);
    updateSettings({ monthlyBudget: isNaN(val) || val <= 0 ? null : val });
  };

  const handleNotifyChange = async (days: number) => {
    await updateSettings({ notifyDaysBefore: days });
    await rescheduleAllNotifications(subscriptions, days);
  };

  const handleExportCSV = async () => {
    if (subscriptions.length === 0) {
      Alert.alert('No Data', 'Add some subscriptions first before exporting.');
      return;
    }
    setExporting(true);
    try {
      await exportSubscriptionsToCSV(subscriptions);
    } catch {
      Alert.alert('Export Failed', 'Could not export your data. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const handleRequestNotifications = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      await rescheduleAllNotifications(subscriptions, settings.notifyDaysBefore);
      Alert.alert('Notifications enabled', 'You will be notified before renewals.');
    } else {
      Alert.alert(
        'Permission denied',
        'Please enable notifications in your device settings.'
      );
    }
  };

  const SettingSection = ({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) => (
    <View style={styles.section}>
      <ThemedText variant="labelSmall" secondary style={styles.sectionTitle}>
        {title}
      </ThemedText>
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
          Shadow.sm,
        ]}
      >
        {children}
      </View>
    </View>
  );

  const SettingRow = ({
    icon,
    label,
    children,
    last = false,
    onPress,
  }: {
    icon: string;
    label: string;
    children?: React.ReactNode;
    last?: boolean;
    onPress?: () => void;
  }) => (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.settingRow,
        !last && { borderBottomWidth: 1, borderBottomColor: palette.border },
      ]}
    >
      <View
        style={[styles.settingIcon, { backgroundColor: palette.surfaceSecondary }]}
      >
        <Ionicons name={icon as any} size={18} color={palette.primary} />
      </View>
      <ThemedText variant="bodyMedium" style={styles.settingLabel}>
        {label}
      </ThemedText>
      {children}
    </Pressable>
  );

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <ThemedText variant="headingLarge" style={styles.title}>
            Settings
          </ThemedText>

          {/* Account */}
          <Pressable
            onPress={() => router.push(user ? '/profile' : '/auth')}
            style={[
              styles.accountCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
              Shadow.sm,
            ]}
          >
            {user ? (
              <>
                <View style={[styles.accountAvatar, { backgroundColor: palette.primary }]}>
                  <ThemedText variant="headingSmall" color="#fff">
                    {('isLocal' in user && user.isLocal
                      ? (user as any).username
                      : user.email ?? '??'
                    ).substring(0, 2).toUpperCase()}
                  </ThemedText>
                </View>
                <View style={styles.accountInfo}>
                  <ThemedText variant="labelLarge" numberOfLines={1}>
                    {'isLocal' in user && user.isLocal
                      ? (user as any).username
                      : user.email}
                  </ThemedText>
                  <ThemedText variant="bodySmall" secondary>
                    Tap to view profile
                  </ThemedText>
                </View>
                <Ionicons name="chevron-forward" size={18} color={palette.textTertiary} />
              </>
            ) : (
              <>
                <View
                  style={[
                    styles.accountAvatar,
                    { backgroundColor: palette.surfaceSecondary },
                  ]}
                >
                  <Ionicons name="person-outline" size={22} color={palette.textSecondary} />
                </View>
                <View style={styles.accountInfo}>
                  <ThemedText variant="labelLarge">Sign In</ThemedText>
                  <ThemedText variant="bodySmall" secondary>
                    Sync data across your devices
                  </ThemedText>
                </View>
                <View style={[styles.signInChip, { backgroundColor: palette.primaryLight }]}>
                  <ThemedText variant="labelSmall" color={palette.primary}>
                    Sign In
                  </ThemedText>
                </View>
              </>
            )}
          </Pressable>

          {/* Appearance */}
          <SettingSection title="APPEARANCE">
            <SettingRow icon="color-palette-outline" label="Theme" last>
              <View style={styles.themeRow}>
                {(['light', 'dark', 'system'] as ThemeOption[]).map((t) => (
                  <Pressable
                    key={t}
                    onPress={() => handleThemeChange(t)}
                    style={[
                      styles.themeBtn,
                      {
                        backgroundColor:
                          settings.theme === t
                            ? palette.primary
                            : palette.surfaceSecondary,
                        borderColor:
                          settings.theme === t
                            ? palette.primary
                            : palette.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        t === 'light'
                          ? 'sunny-outline'
                          : t === 'dark'
                          ? 'moon-outline'
                          : 'phone-portrait-outline'
                      }
                      size={14}
                      color={settings.theme === t ? '#fff' : palette.textSecondary}
                    />
                    <ThemedText
                      variant="labelSmall"
                      color={
                        settings.theme === t ? '#fff' : palette.textSecondary
                      }
                    >
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </SettingRow>
          </SettingSection>

          {/* Currency */}
          <SettingSection title="CURRENCY & BUDGET">
            <SettingRow
              icon="cash-outline"
              label="Default Currency"
              onPress={() => setShowCurrencyPicker(true)}
            >
              <View style={styles.rowRight}>
                <ThemedText variant="labelLarge" color={palette.primary}>
                  {settings.currency}
                </ThemedText>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={palette.textTertiary}
                />
              </View>
            </SettingRow>
            <SettingRow icon="wallet-outline" label="Monthly Budget" last>
              <View style={styles.budgetInput}>
                <TextInput
                  style={[
                    styles.budgetField,
                    {
                      backgroundColor: palette.surfaceSecondary,
                      borderColor: palette.border,
                      color: palette.text,
                    },
                  ]}
                  placeholder="0.00"
                  placeholderTextColor={palette.textTertiary}
                  value={budgetInput}
                  onChangeText={setBudgetInput}
                  keyboardType="decimal-pad"
                  onBlur={handleBudgetSave}
                  onSubmitEditing={handleBudgetSave}
                />
                {settings.monthlyBudget && (
                  <Pressable
                    onPress={() => {
                      setBudgetInput('');
                      updateSettings({ monthlyBudget: null });
                    }}
                  >
                    <Ionicons name="close-circle" size={18} color={palette.textTertiary} />
                  </Pressable>
                )}
              </View>
            </SettingRow>
          </SettingSection>

          {/* Notifications */}
          <SettingSection title="NOTIFICATIONS">
            <SettingRow icon="notifications-outline" label="Enable Notifications" onPress={handleRequestNotifications}>
              <View style={styles.rowRight}>
                <Ionicons name="chevron-forward" size={16} color={palette.textTertiary} />
              </View>
            </SettingRow>
            <SettingRow icon="alarm-outline" label="Remind Me" last>
              <View style={styles.notifyOptions}>
                {NOTIFY_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt.value}
                    onPress={() => handleNotifyChange(opt.value)}
                    style={[
                      styles.notifyChip,
                      {
                        backgroundColor:
                          settings.notifyDaysBefore === opt.value
                            ? palette.primary
                            : palette.surfaceSecondary,
                        borderColor:
                          settings.notifyDaysBefore === opt.value
                            ? palette.primary
                            : palette.border,
                      },
                    ]}
                  >
                    <ThemedText
                      variant="labelSmall"
                      color={
                        settings.notifyDaysBefore === opt.value
                          ? '#fff'
                          : palette.textSecondary
                      }
                    >
                      {opt.label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </SettingRow>
          </SettingSection>

          {/* Data */}
          <SettingSection title="DATA">
            <SettingRow
              icon="download-outline"
              label={exporting ? 'Exporting...' : 'Export to CSV'}
              onPress={handleExportCSV}
              last
            >
              <View style={styles.rowRight}>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={palette.textTertiary}
                />
              </View>
            </SettingRow>
          </SettingSection>

          {/* Stats */}
          <View
            style={[
              styles.statsCard,
              { backgroundColor: palette.primaryLight, borderColor: palette.primary + '30' },
            ]}
          >
            <ThemedText variant="labelMedium" color={palette.primary}>
              App Stats
            </ThemedText>
            <View style={styles.statItems}>
              <View style={styles.statItem}>
                <ThemedText variant="headingMedium" color={palette.primary}>
                  {subscriptions.length}
                </ThemedText>
                <ThemedText variant="caption" secondary>
                  Total
                </ThemedText>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <ThemedText variant="headingMedium" color={palette.success}>
                  {subscriptions.filter((s) => s.status === 'active').length}
                </ThemedText>
                <ThemedText variant="caption" secondary>
                  Active
                </ThemedText>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <ThemedText variant="headingMedium" color={palette.warning}>
                  {subscriptions.filter((s) => s.status === 'trial').length}
                </ThemedText>
                <ThemedText variant="caption" secondary>
                  Trials
                </ThemedText>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <ThemedText variant="headingMedium" color={palette.textSecondary}>
                  {subscriptions.filter((s) => s.status === 'paused').length}
                </ThemedText>
                <ThemedText variant="caption" secondary>
                  Paused
                </ThemedText>
              </View>
            </View>
          </View>

          <ThemedText variant="caption" tertiary style={styles.version}>
            Subscription Tracker v1.0.0
          </ThemedText>
        </ScrollView>
      </SafeAreaView>

      {/* Currency Picker */}
      <Modal
        visible={showCurrencyPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCurrencyPicker(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: palette.overlay }]}>
          <View
            style={[styles.modalSheet, { backgroundColor: palette.surface }]}
          >
            <View
              style={[styles.modalHeader, { borderBottomColor: palette.border }]}
            >
              <ThemedText variant="headingMedium">Select Currency</ThemedText>
              <Pressable onPress={() => setShowCurrencyPicker(false)}>
                <Ionicons name="close" size={24} color={palette.text} />
              </Pressable>
            </View>
            <FlatList
              data={CURRENCIES}
              keyExtractor={(item) => item.code}
              contentContainerStyle={{ paddingVertical: Spacing.sm }}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    updateSettings({ currency: item.code });
                    setShowCurrencyPicker(false);
                  }}
                  style={[
                    styles.currencyItem,
                    {
                      backgroundColor:
                        settings.currency === item.code
                          ? palette.primaryLight
                          : 'transparent',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.symbolCircle,
                      { backgroundColor: palette.surfaceSecondary },
                    ]}
                  >
                    <ThemedText variant="headingSmall">{item.symbol}</ThemedText>
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText variant="labelLarge">{item.code}</ThemedText>
                    <ThemedText variant="bodySmall" secondary>
                      {item.name}
                    </ThemedText>
                  </View>
                  {settings.currency === item.code && (
                    <Ionicons
                      name="checkmark-circle"
                      size={22}
                      color={palette.primary}
                    />
                  )}
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    paddingBottom: Spacing.xxxl,
  },
  title: {
    paddingTop: Spacing.sm,
    marginBottom: Spacing.md,
  },
  section: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    paddingHorizontal: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  sectionCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    flex: 1,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  themeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  themeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  budgetInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  budgetField: {
    height: 36,
    width: 100,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 14,
    textAlign: 'right',
  },
  notifyOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    justifyContent: 'flex-end',
    flex: 1,
  },
  notifyChip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  statsCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  statItems: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(124,58,237,0.2)',
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  accountAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountInfo: {
    flex: 1,
    gap: 2,
  },
  signInChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
  },
  version: {
    textAlign: 'center',
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    marginHorizontal: Spacing.sm,
  },
  symbolCircle: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
