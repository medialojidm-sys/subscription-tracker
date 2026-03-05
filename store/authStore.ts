import { create } from 'zustand';
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase';
import { storage } from '@/lib/storage';
import type { User, Session } from '@supabase/supabase-js';

const LOCAL_AUTH_KEY = 'local_auth_user';

export type LocalUser = {
  id: string;
  email: string;
  username: string;
  created_at: string;
  last_sign_in_at: string;
  app_metadata: { provider: string };
  isLocal: true;
};

type AuthUser = User | LocalUser;

const DEMO_ACCOUNTS: { username: string; password: string; email: string }[] = [
  { username: 'admin', password: 'admin', email: 'admin@subscriptiontracker.app' },
];

type AuthStore = {
  user: AuthUser | null;
  session: Session | null;
  isLoading: boolean;
  initialize: () => Promise<void>;
  setSession: (session: Session | null) => void;
  localSignIn: (username: string, password: string) => Promise<void>;
  localSignUp: (username: string, password: string, email: string) => Promise<void>;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  session: null,
  isLoading: true,

  initialize: async () => {
    try {
      const localUser = await storage.get<LocalUser>(LOCAL_AUTH_KEY);
      if (localUser) {
        set({ user: localUser, isLoading: false });
        return;
      }

      if (isSupabaseConfigured) {
        const supabase = getSupabase();
        const { data } = await supabase.auth.getSession();
        set({
          session: data.session,
          user: data.session?.user ?? null,
          isLoading: false,
        });

        supabase.auth.onAuthStateChange((_event, session) => {
          set({ session, user: session?.user ?? null });
        });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  setSession: (session) => {
    set({ session, user: session?.user ?? null });
  },

  localSignIn: async (username, password) => {
    const demo = DEMO_ACCOUNTS.find(
      (a) => a.username === username && a.password === password
    );

    const stored = await storage.get<LocalUser[]>('local_users');
    const registeredUser = stored?.find(
      (u) => u.username === username
    );

    if (demo) {
      const localUser: LocalUser = {
        id: `local_${demo.username}`,
        email: demo.email,
        username: demo.username,
        created_at: new Date().toISOString(),
        last_sign_in_at: new Date().toISOString(),
        app_metadata: { provider: 'local' },
        isLocal: true,
      };
      await storage.set(LOCAL_AUTH_KEY, localUser);
      set({ user: localUser });
      return;
    }

    if (registeredUser) {
      const updatedUser: LocalUser = {
        ...registeredUser,
        last_sign_in_at: new Date().toISOString(),
      };
      await storage.set(LOCAL_AUTH_KEY, updatedUser);
      set({ user: updatedUser });
      return;
    }

    throw new Error('Invalid username or password.');
  },

  localSignUp: async (username, password, email) => {
    const demo = DEMO_ACCOUNTS.find((a) => a.username === username);
    if (demo) {
      throw new Error('This username is already taken.');
    }

    const stored = await storage.get<LocalUser[]>('local_users') ?? [];
    if (stored.find((u) => u.username === username)) {
      throw new Error('This username is already taken.');
    }

    const newUser: LocalUser = {
      id: `local_${Date.now().toString(36)}`,
      email: email || `${username}@local`,
      username,
      created_at: new Date().toISOString(),
      last_sign_in_at: new Date().toISOString(),
      app_metadata: { provider: 'local' },
      isLocal: true,
    };

    stored.push(newUser);
    await storage.set('local_users', stored);
    await storage.set(LOCAL_AUTH_KEY, newUser);
    set({ user: newUser });
  },

  signOut: async () => {
    const currentUser = get().user;
    if (currentUser && 'isLocal' in currentUser) {
      await storage.remove(LOCAL_AUTH_KEY);
    } else if (isSupabaseConfigured) {
      await getSupabase().auth.signOut();
    }
    set({ session: null, user: null });
  },
}));
