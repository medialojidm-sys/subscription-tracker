import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  Switch,
  Modal,
  FlatList,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { safeGoBack } from '@/utils/navigation';
import { Subscription, BillingCycle, SubscriptionStatus } from '@/types';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useTheme } from './useTheme';
import { ThemedText } from './ThemedText';
import { Spacing, Radius } from '@/constants/theme';
import {
  CATEGORIES,
  CURRENCIES,
  SUBSCRIPTION_COLORS,
} from '@/constants/categories';
import { format } from 'date-fns';
import { rescheduleAllNotifications } from '@/lib/notifications';

type FormData = {
  name: string;
  color: string;
  cost: string;
  currency: string;
  billingCycle: BillingCycle;
  customDays: string;
  category: string;
  startDate: string;
  notes: string;
  status: SubscriptionStatus;
  trialEndDate: string;
};

type Props = {
  existing?: Subscription;
};

export const SubscriptionForm: React.FC<Props> = ({ existing }) => {
  const { palette } = useTheme();
  const addSubscription = useSubscriptionStore((s) => s.addSubscription);
  const updateSubscription = useSubscriptionStore((s) => s.updateSubscription);
  const subscriptions = useSubscriptionStore((s) => s.subscriptions);
  const settings = useSettingsStore((s) => s.settings);
  const isEditing = !!existing;

  const [form, setForm] = useState<FormData>({
    name: existing?.name ?? '',
    color: existing?.color ?? SUBSCRIPTION_COLORS[0],
    cost: existing?.cost.toString() ?? '',
    currency: existing?.currency ?? settings.currency,
    billingCycle: existing?.billingCycle ?? 'monthly',
    customDays: existing?.customDays?.toString() ?? '30',
    category: existing?.category ?? 'entertainment',
    startDate: existing?.startDate ?? new Date().toISOString().split('T')[0],
    notes: existing?.notes ?? '',
    status: existing?.status ?? 'active',
    trialEndDate: existing?.trialEndDate ?? '',
  });

  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const updateField = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.cost || isNaN(parseFloat(form.cost)) || parseFloat(form.cost) <= 0) {
      newErrors.cost = 'Enter a valid cost';
    }
    if (form.billingCycle === 'custom' && (!form.customDays || parseInt(form.customDays) < 1)) {
      newErrors.customDays = 'Enter a valid number of days';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const data = {
        name: form.name.trim(),
        color: form.color,
        cost: parseFloat(form.cost),
        currency: form.currency,
        billingCycle: form.billingCycle,
        customDays:
          form.billingCycle === 'custom' ? parseInt(form.customDays) : undefined,
        category: form.category,
        startDate: form.startDate,
        notes: form.notes.trim() || undefined,
        status: form.status,
        trialEndDate:
          form.status === 'trial' && form.trialEndDate
            ? form.trialEndDate
            : undefined,
      };

      if (isEditing && existing) {
        await updateSubscription(existing.id, data);
      } else {
        await addSubscription(data);
      }

      const allSubs = subscriptions;
      await rescheduleAllNotifications(allSubs, settings.notifyDaysBefore);
      safeGoBack();
    } catch {
      Alert.alert('Error', 'Failed to save subscription. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const selectedCategory = CATEGORIES.find((c) => c.id === form.category);

  const inputStyle = [
    styles.input,
    {
      backgroundColor: palette.surfaceSecondary,
      borderColor: palette.border,
      color: palette.text,
    },
  ];

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* Color Picker */}
      <ThemedText variant="labelLarge" style={styles.label}>
        Accent Color
      </ThemedText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.colorRow}>
          {SUBSCRIPTION_COLORS.map((color) => (
            <Pressable
              key={color}
              onPress={() => updateField('color', color)}
              style={[
                styles.colorDot,
                { backgroundColor: color },
                form.color === color && styles.colorDotSelected,
              ]}
            >
              {form.color === color && (
                <Ionicons name="checkmark" size={14} color="#fff" />
              )}
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Name */}
      <ThemedText variant="labelLarge" style={styles.label}>
        Name *
      </ThemedText>
      <TextInput
        style={inputStyle}
        placeholder="e.g. Netflix, Spotify"
        placeholderTextColor={palette.textTertiary}
        value={form.name}
        onChangeText={(v) => updateField('name', v)}
      />
      {errors.name && (
        <ThemedText variant="caption" color={palette.danger}>
          {errors.name}
        </ThemedText>
      )}

      {/* Cost & Currency */}
      <ThemedText variant="labelLarge" style={styles.label}>
        Cost *
      </ThemedText>
      <View style={styles.row}>
        <Pressable
          onPress={() => setShowCurrencyPicker(true)}
          style={[
            styles.currencyBtn,
            { backgroundColor: palette.surfaceSecondary, borderColor: palette.border },
          ]}
        >
          <ThemedText variant="labelLarge">{form.currency}</ThemedText>
          <Ionicons name="chevron-down" size={14} color={palette.textSecondary} />
        </Pressable>
        <TextInput
          style={[inputStyle, styles.costInput]}
          placeholder="0.00"
          placeholderTextColor={palette.textTertiary}
          value={form.cost}
          onChangeText={(v) => updateField('cost', v)}
          keyboardType="decimal-pad"
        />
      </View>
      {errors.cost && (
        <ThemedText variant="caption" color={palette.danger}>
          {errors.cost}
        </ThemedText>
      )}

      {/* Billing Cycle */}
      <ThemedText variant="labelLarge" style={styles.label}>
        Billing Cycle
      </ThemedText>
      <View style={styles.cycleRow}>
        {(['weekly', 'monthly', 'yearly', 'custom'] as BillingCycle[]).map((cycle) => (
          <Pressable
            key={cycle}
            onPress={() => updateField('billingCycle', cycle)}
            style={[
              styles.cycleBtn,
              {
                backgroundColor:
                  form.billingCycle === cycle
                    ? palette.primary
                    : palette.surfaceSecondary,
                borderColor:
                  form.billingCycle === cycle ? palette.primary : palette.border,
              },
            ]}
          >
            <ThemedText
              variant="labelMedium"
              color={form.billingCycle === cycle ? '#fff' : palette.textSecondary}
            >
              {cycle.charAt(0).toUpperCase() + cycle.slice(1)}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      {form.billingCycle === 'custom' && (
        <>
          <ThemedText variant="labelLarge" style={styles.label}>
            Every N Days
          </ThemedText>
          <TextInput
            style={inputStyle}
            placeholder="30"
            placeholderTextColor={palette.textTertiary}
            value={form.customDays}
            onChangeText={(v) => updateField('customDays', v)}
            keyboardType="number-pad"
          />
          {errors.customDays && (
            <ThemedText variant="caption" color={palette.danger}>
              {errors.customDays}
            </ThemedText>
          )}
        </>
      )}

      {/* Category */}
      <ThemedText variant="labelLarge" style={styles.label}>
        Category
      </ThemedText>
      <Pressable
        onPress={() => setShowCategoryPicker(true)}
        style={[
          styles.pickerBtn,
          { backgroundColor: palette.surfaceSecondary, borderColor: palette.border },
        ]}
      >
        {selectedCategory && (
          <View
            style={[
              styles.catIcon,
              { backgroundColor: selectedCategory.color + '22' },
            ]}
          >
            <Ionicons
              name={selectedCategory.icon as any}
              size={16}
              color={selectedCategory.color}
            />
          </View>
        )}
        <ThemedText variant="bodyMedium">{selectedCategory?.label}</ThemedText>
        <Ionicons
          name="chevron-down"
          size={16}
          color={palette.textSecondary}
          style={styles.pickerChevron}
        />
      </Pressable>

      {/* Start Date */}
      <ThemedText variant="labelLarge" style={styles.label}>
        Start Date
      </ThemedText>
      <TextInput
        style={inputStyle}
        placeholder="YYYY-MM-DD"
        placeholderTextColor={palette.textTertiary}
        value={form.startDate}
        onChangeText={(v) => updateField('startDate', v)}
      />

      {/* Status */}
      <ThemedText variant="labelLarge" style={styles.label}>
        Status
      </ThemedText>
      <View style={styles.statusRow}>
        {(['active', 'paused', 'trial'] as SubscriptionStatus[]).map((s) => (
          <Pressable
            key={s}
            onPress={() => updateField('status', s)}
            style={[
              styles.statusBtn,
              {
                backgroundColor:
                  form.status === s
                    ? s === 'active'
                      ? palette.successLight
                      : s === 'paused'
                      ? palette.surfaceSecondary
                      : palette.primaryLight
                    : palette.surfaceSecondary,
                borderColor:
                  form.status === s
                    ? s === 'active'
                      ? palette.success
                      : s === 'paused'
                      ? palette.border
                      : palette.primary
                    : palette.border,
              },
            ]}
          >
            <ThemedText
              variant="labelMedium"
              color={
                form.status === s
                  ? s === 'active'
                    ? palette.success
                    : s === 'paused'
                    ? palette.textSecondary
                    : palette.primary
                  : palette.textSecondary
              }
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      {form.status === 'trial' && (
        <>
          <ThemedText variant="labelLarge" style={styles.label}>
            Trial End Date
          </ThemedText>
          <TextInput
            style={inputStyle}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={palette.textTertiary}
            value={form.trialEndDate}
            onChangeText={(v) => updateField('trialEndDate', v)}
          />
        </>
      )}

      {/* Notes */}
      <ThemedText variant="labelLarge" style={styles.label}>
        Notes
      </ThemedText>
      <TextInput
        style={[inputStyle, styles.notesInput]}
        placeholder="Optional notes..."
        placeholderTextColor={palette.textTertiary}
        value={form.notes}
        onChangeText={(v) => updateField('notes', v)}
        multiline
        numberOfLines={3}
        textAlignVertical="top"
      />

      {/* Save Button */}
      <Pressable
        onPress={handleSave}
        disabled={saving}
        style={[
          styles.saveBtn,
          { backgroundColor: palette.primary, opacity: saving ? 0.7 : 1 },
        ]}
      >
        <ThemedText variant="labelLarge" color="#fff">
          {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Subscription'}
        </ThemedText>
      </Pressable>

      {/* Category Picker Modal */}
      <Modal
        visible={showCategoryPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCategoryPicker(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: palette.overlay }]}>
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: palette.surface },
            ]}
          >
            <View style={styles.modalHeader}>
              <ThemedText variant="headingMedium">Select Category</ThemedText>
              <Pressable onPress={() => setShowCategoryPicker(false)}>
                <Ionicons name="close" size={24} color={palette.text} />
              </Pressable>
            </View>
            <FlatList
              data={CATEGORIES}
              keyExtractor={(item) => item.id}
              numColumns={3}
              contentContainerStyle={styles.categoryGrid}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    updateField('category', item.id);
                    setShowCategoryPicker(false);
                  }}
                  style={[
                    styles.categoryItem,
                    {
                      backgroundColor:
                        form.category === item.id
                          ? item.color + '22'
                          : palette.surfaceSecondary,
                      borderColor:
                        form.category === item.id ? item.color : 'transparent',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.catIconLarge,
                      { backgroundColor: item.color + '22' },
                    ]}
                  >
                    <Ionicons
                      name={item.icon as any}
                      size={22}
                      color={item.color}
                    />
                  </View>
                  <ThemedText
                    variant="caption"
                    style={{ textAlign: 'center' }}
                    color={
                      form.category === item.id ? item.color : palette.textSecondary
                    }
                  >
                    {item.label}
                  </ThemedText>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Currency Picker Modal */}
      <Modal
        visible={showCurrencyPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCurrencyPicker(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: palette.overlay }]}>
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: palette.surface },
            ]}
          >
            <View style={styles.modalHeader}>
              <ThemedText variant="headingMedium">Select Currency</ThemedText>
              <Pressable onPress={() => setShowCurrencyPicker(false)}>
                <Ionicons name="close" size={24} color={palette.text} />
              </Pressable>
            </View>
            <FlatList
              data={CURRENCIES}
              keyExtractor={(item) => item.code}
              contentContainerStyle={{ padding: Spacing.lg }}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    updateField('currency', item.code);
                    setShowCurrencyPicker(false);
                  }}
                  style={[
                    styles.currencyItem,
                    {
                      backgroundColor:
                        form.currency === item.code
                          ? palette.primaryLight
                          : 'transparent',
                      borderBottomColor: palette.border,
                    },
                  ]}
                >
                  <ThemedText variant="headingSmall">{item.symbol}</ThemedText>
                  <View style={{ flex: 1 }}>
                    <ThemedText variant="labelLarge">{item.code}</ThemedText>
                    <ThemedText variant="bodySmall" secondary>
                      {item.name}
                    </ThemedText>
                  </View>
                  {form.currency === item.code && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={palette.primary}
                    />
                  )}
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    paddingBottom: Spacing.xxxl,
  },
  label: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  input: {
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 15,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  currencyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    height: 48,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  costInput: {
    flex: 1,
  },
  cycleRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  cycleBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  pickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    height: 48,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  catIcon: {
    width: 28,
    height: 28,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerChevron: {
    marginLeft: 'auto',
  },
  statusRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statusBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
  },
  notesInput: {
    height: 88,
    paddingTop: Spacing.md,
  },
  saveBtn: {
    height: 52,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.lg,
  },
  colorRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDotSelected: {
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  categoryGrid: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  categoryItem: {
    flex: 1,
    margin: Spacing.xs,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: 80,
    justifyContent: 'center',
  },
  catIconLarge: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.sm,
  },
});
