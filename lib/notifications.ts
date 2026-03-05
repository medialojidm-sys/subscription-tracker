import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Subscription } from '@/types';
import { parseISO, subDays, isFuture } from 'date-fns';
import { formatRenewalDate } from '@/utils/dateHelpers';
import { formatCurrency } from '@/utils/currency';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return false;

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
};

export const scheduleRenewalNotification = async (
  subscription: Subscription,
  daysBefore: number
): Promise<string | null> => {
  if (Platform.OS === 'web') return null;

  const renewalDate = parseISO(subscription.nextRenewal);
  const notifyDate = subDays(renewalDate, daysBefore);

  if (!isFuture(notifyDate)) return null;

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: `${subscription.name} renews soon`,
      body: `Your ${subscription.name} subscription (${formatCurrency(subscription.cost, subscription.currency)}) renews on ${formatRenewalDate(subscription.nextRenewal)}.`,
      data: { subscriptionId: subscription.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: notifyDate,
    },
  });

  return id;
};

export const cancelAllNotifications = async (): Promise<void> => {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
};

export const rescheduleAllNotifications = async (
  subscriptions: Subscription[],
  daysBefore: number
): Promise<void> => {
  await cancelAllNotifications();
  const permitted = await requestNotificationPermission();
  if (!permitted) return;

  const activeSubscriptions = subscriptions.filter((s) => s.status !== 'paused');
  await Promise.all(
    activeSubscriptions.map((s) => scheduleRenewalNotification(s, daysBefore))
  );
};
