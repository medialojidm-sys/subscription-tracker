import { create } from 'zustand';
import { Settings } from '@/types';
import { storage, STORAGE_KEYS } from '@/lib/storage';

const DEFAULT_SETTINGS: Settings = {
  currency: 'USD',
  monthlyBudget: null,
  theme: 'system',
  notifyDaysBefore: 3,
  userId: undefined,
};

type SettingsStore = {
  settings: Settings;
  isLoaded: boolean;
  loadSettings: () => Promise<void>;
  updateSettings: (data: Partial<Settings>) => Promise<void>;
};

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  isLoaded: false,

  loadSettings: async () => {
    const stored = await storage.get<Settings>(STORAGE_KEYS.SETTINGS);
    set({ settings: { ...DEFAULT_SETTINGS, ...stored }, isLoaded: true });
  },

  updateSettings: async (data) => {
    const updated = { ...get().settings, ...data };
    set({ settings: updated });
    await storage.set(STORAGE_KEYS.SETTINGS, updated);
  },
}));
