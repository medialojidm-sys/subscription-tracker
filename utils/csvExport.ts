import * as Sharing from 'expo-sharing';
import {
  cacheDirectory,
  writeAsStringAsync,
  EncodingType,
} from 'expo-file-system/legacy';
import { Subscription } from '@/types';
import { formatRenewalDate, getBillingCycleLabel } from './dateHelpers';

export const exportSubscriptionsToCSV = async (
  subscriptions: Subscription[]
): Promise<void> => {
  const headers = [
    'Name',
    'Cost',
    'Currency',
    'Billing Cycle',
    'Category',
    'Status',
    'Start Date',
    'Next Renewal',
    'Notes',
  ];

  const rows = subscriptions.map((s) => [
    `"${s.name}"`,
    s.cost.toString(),
    s.currency,
    getBillingCycleLabel(s.billingCycle, s.customDays),
    s.category,
    s.status,
    formatRenewalDate(s.startDate),
    formatRenewalDate(s.nextRenewal),
    `"${s.notes ?? ''}"`,
  ]);

  const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');

  const fileUri = `${cacheDirectory}subscriptions_export.csv`;
  await writeAsStringAsync(fileUri, csvContent, {
    encoding: EncodingType.UTF8,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(fileUri, {
      mimeType: 'text/csv',
      dialogTitle: 'Export Subscriptions',
      UTI: 'public.comma-separated-values-text',
    });
  }
};
