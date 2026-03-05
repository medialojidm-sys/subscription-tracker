import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  differenceInDays,
  format,
  formatDistanceToNow,
  isAfter,
  isBefore,
  parseISO,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { BillingCycle, Subscription } from '@/types';

export const computeNextRenewal = (
  startDate: string,
  billingCycle: BillingCycle,
  customDays?: number
): string => {
  const start = parseISO(startDate);
  const now = new Date();
  let next = new Date(start);

  while (isBefore(next, now) || next.toDateString() === now.toDateString()) {
    switch (billingCycle) {
      case 'weekly':
        next = addWeeks(next, 1);
        break;
      case 'monthly':
        next = addMonths(next, 1);
        break;
      case 'yearly':
        next = addYears(next, 1);
        break;
      case 'custom':
        next = addDays(next, customDays ?? 30);
        break;
    }
  }

  return next.toISOString();
};

export const getDaysUntilRenewal = (nextRenewal: string): number => {
  return differenceInDays(parseISO(nextRenewal), new Date());
};

export const formatRenewalDate = (dateStr: string): string => {
  return format(parseISO(dateStr), 'MMM d, yyyy');
};

export const formatRenewalCountdown = (dateStr: string): string => {
  const days = getDaysUntilRenewal(dateStr);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days < 0) return 'Overdue';
  return `In ${days} days`;
};

export const isRenewingSoon = (nextRenewal: string, days = 7): boolean => {
  const daysLeft = getDaysUntilRenewal(nextRenewal);
  return daysLeft >= 0 && daysLeft <= days;
};

export const getUpcomingRenewals = (
  subscriptions: Subscription[],
  days = 7
): Subscription[] => {
  return subscriptions
    .filter(
      (s) =>
        s.status !== 'paused' && isRenewingSoon(s.nextRenewal, days)
    )
    .sort(
      (a, b) =>
        parseISO(a.nextRenewal).getTime() - parseISO(b.nextRenewal).getTime()
    );
};

export const getMonthlyCost = (
  sub: Subscription
): number => {
  switch (sub.billingCycle) {
    case 'weekly':
      return sub.cost * 4.33;
    case 'monthly':
      return sub.cost;
    case 'yearly':
      return sub.cost / 12;
    case 'custom':
      return sub.cost / ((sub.customDays ?? 30) / 30);
    default:
      return sub.cost;
  }
};

export const getYearlyCost = (sub: Subscription): number => {
  return getMonthlyCost(sub) * 12;
};

export const getBillingCycleLabel = (cycle: BillingCycle, customDays?: number): string => {
  switch (cycle) {
    case 'weekly': return 'Weekly';
    case 'monthly': return 'Monthly';
    case 'yearly': return 'Yearly';
    case 'custom': return `Every ${customDays ?? 30} days`;
  }
};

export const getLast6Months = (): string[] => {
  const months = [];
  for (let i = 5; i >= 0; i--) {
    months.push(format(subMonths(new Date(), i), 'MMM yyyy'));
  }
  return months;
};

export const getMonthlySpendHistory = (
  subscriptions: Subscription[]
): { month: string; total: number }[] => {
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    const monthLabel = format(date, 'MMM');
    const activeSubscriptions = subscriptions.filter((s) => {
      if (s.status === 'paused') return false;
      const start = parseISO(s.startDate);
      return isBefore(start, date) || start.getMonth() === date.getMonth();
    });
    const total = activeSubscriptions.reduce(
      (sum, s) => sum + getMonthlyCost(s),
      0
    );
    months.push({ month: monthLabel, total: parseFloat(total.toFixed(2)) });
  }
  return months;
};
