import { create } from 'zustand';
import { Subscription } from '@/types';
import { storage, STORAGE_KEYS } from '@/lib/storage';
import { computeNextRenewal } from '@/utils/dateHelpers';
import { getMonthlyCost } from '@/utils/dateHelpers';
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 11);
};

export type CurrencyTotal = { currency: string; total: number };

type SubscriptionStore = {
  subscriptions: Subscription[];
  isLoaded: boolean;
  loadSubscriptions: () => Promise<void>;
  addSubscription: (data: Omit<Subscription, 'id' | 'nextRenewal' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateSubscription: (id: string, data: Partial<Omit<Subscription, 'id' | 'createdAt'>>) => Promise<void>;
  deleteSubscription: (id: string) => Promise<void>;
  getTotalMonthlyCost: () => number;
  getTotalYearlyCost: () => number;
  getMonthlyCostByCurrency: () => CurrencyTotal[];
  getActiveSubscriptions: () => Subscription[];
};

export const useSubscriptionStore = create<SubscriptionStore>((set, get) => ({
  subscriptions: [],
  isLoaded: false,

  loadSubscriptions: async () => {
    const stored = await storage.get<Subscription[]>(STORAGE_KEYS.SUBSCRIPTIONS);
    set({ subscriptions: stored ?? [], isLoaded: true });
  },

  addSubscription: async (data) => {
    const now = new Date().toISOString();
    const nextRenewal = computeNextRenewal(data.startDate, data.billingCycle, data.customDays);
    const newSub: Subscription = {
      ...data,
      id: generateId(),
      nextRenewal,
      createdAt: now,
      updatedAt: now,
    };
    const updated = [...get().subscriptions, newSub];
    set({ subscriptions: updated });
    await storage.set(STORAGE_KEYS.SUBSCRIPTIONS, updated);
  },

  updateSubscription: async (id, data) => {
    const subscriptions = get().subscriptions.map((s) => {
      if (s.id !== id) return s;
      const updated = { ...s, ...data, updatedAt: new Date().toISOString() };
      if (data.startDate || data.billingCycle || data.customDays !== undefined) {
        updated.nextRenewal = computeNextRenewal(
          updated.startDate,
          updated.billingCycle,
          updated.customDays
        );
      }
      return updated;
    });
    set({ subscriptions });
    await storage.set(STORAGE_KEYS.SUBSCRIPTIONS, subscriptions);
  },

  deleteSubscription: async (id) => {
    const subscriptions = get().subscriptions.filter((s) => s.id !== id);
    set({ subscriptions });
    await storage.set(STORAGE_KEYS.SUBSCRIPTIONS, subscriptions);
  },

  getTotalMonthlyCost: () => {
    return get()
      .subscriptions.filter((s) => s.status !== 'paused')
      .reduce((sum, s) => sum + getMonthlyCost(s), 0);
  },

  getTotalYearlyCost: () => {
    return get().getTotalMonthlyCost() * 12;
  },

  getMonthlyCostByCurrency: () => {
    const map: Record<string, number> = {};
    get()
      .subscriptions.filter((s) => s.status !== 'paused')
      .forEach((s) => {
        map[s.currency] = (map[s.currency] ?? 0) + getMonthlyCost(s);
      });
    return Object.entries(map).map(([currency, total]) => ({ currency, total }));
  },

  getActiveSubscriptions: () => {
    return get().subscriptions.filter((s) => s.status === 'active');
  },
}));
