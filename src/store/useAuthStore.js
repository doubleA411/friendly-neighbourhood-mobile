import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

const KEY_TOKEN       = 'firebase_token';
const KEY_ALIAS       = 'fn_alias';
const KEY_KARMA       = 'fn_karma_xp';
const KEY_ONBOARDING  = 'fn_onboarding_done';

const useAuthStore = create((set, get) => ({
  alias: null,
  karmaXP: 0,
  isAuthenticated: false,

  // Gate: don't render nav until we've tried to rehydrate from SecureStore.
  authChecked: false,

  onboardingDone: false,
  onboardingChecked: false,

  // Called once on app start. Restores session from SecureStore if a token exists.
  rehydrate: async () => {
    try {
      const [token, alias, karmaRaw] = await Promise.all([
        SecureStore.getItemAsync(KEY_TOKEN),
        SecureStore.getItemAsync(KEY_ALIAS),
        SecureStore.getItemAsync(KEY_KARMA),
      ]);
      if (token) {
        set({
          alias: alias || null,
          karmaXP: karmaRaw ? parseInt(karmaRaw, 10) || 0 : 0,
          isAuthenticated: true,
        });
      }
    } catch {
      /* fall through — user will land on auth stack */
    } finally {
      set({ authChecked: true });
    }
  },

  checkOnboarding: async () => {
    const done = await SecureStore.getItemAsync(KEY_ONBOARDING);
    set({ onboardingDone: done === 'true', onboardingChecked: true });
  },

  completeOnboarding: async () => {
    await SecureStore.setItemAsync(KEY_ONBOARDING, 'true');
    set({ onboardingDone: true });
  },

  login: async ({ firebase_token, alias, karma_xp }) => {
    await Promise.all([
      SecureStore.setItemAsync(KEY_TOKEN, firebase_token),
      SecureStore.setItemAsync(KEY_ALIAS, alias || ''),
      SecureStore.setItemAsync(KEY_KARMA, String(karma_xp ?? 0)),
    ]);
    set({ alias, karmaXP: karma_xp || 0, isAuthenticated: true });
  },

  logout: async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(KEY_TOKEN),
      SecureStore.deleteItemAsync(KEY_ALIAS),
      SecureStore.deleteItemAsync(KEY_KARMA),
    ]);
    set({ alias: null, karmaXP: 0, isAuthenticated: false });
  },

  // Called when the app receives a 401 — clear auth without navigating manually.
  sessionExpired: async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(KEY_TOKEN),
      SecureStore.deleteItemAsync(KEY_ALIAS),
      SecureStore.deleteItemAsync(KEY_KARMA),
    ]);
    set({ alias: null, karmaXP: 0, isAuthenticated: false });
  },

  setKarmaXP: (xp) => {
    SecureStore.setItemAsync(KEY_KARMA, String(xp ?? 0)).catch(() => {});
    set({ karmaXP: xp });
  },
}));

export default useAuthStore;
