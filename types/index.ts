export type BillingCycle = 'weekly' | 'monthly' | 'yearly' | 'custom';
export type SubscriptionStatus = 'active' | 'paused' | 'trial';

export type Subscription = {
  id: string;
  name: string;
  color: string;
  cost: number;
  currency: string;
  billingCycle: BillingCycle;
  customDays?: number;
  category: string;
  startDate: string;
  nextRenewal: string;
  notes?: string;
  status: SubscriptionStatus;
  trialEndDate?: string;
  createdAt: string;
  updatedAt: string;
};

export type Settings = {
  currency: string;
  monthlyBudget: number | null;
  theme: 'light' | 'dark' | 'system';
  notifyDaysBefore: number;
  userId?: string;
};

export type SpendingByCategory = {
  categoryId: string;
  total: number;
  count: number;
};

export type MonthlySpend = {
  month: string;
  total: number;
};
