import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

const ONBOARDING_KEY = 'fn_onboarding_done';

const useAuthStore = create((set) => ({
  alias: null,
  karmaXP: 0,
  isAuthenticated: false,
  onboardingDone: false,
  onboardingChecked: false,

  checkOnboarding: async () => {
    const done = await SecureStore.getItemAsync(ONBOARDING_KEY);
    set({ onboardingDone: done === 'true', onboardingChecked: true });
  },

  completeOnboarding: async () => {
    await SecureStore.setItemAsync(ONBOARDING_KEY, 'true');
    set({ onboardingDone: true });
  },

  login: async ({ firebase_token, alias, karma_xp }) => {
    await SecureStore.setItemAsync('firebase_token', firebase_token);
    set({ alias, karmaXP: karma_xp, isAuthenticated: true });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('firebase_token');
    set({ alias: null, karmaXP: 0, isAuthenticated: false });
  },

  setKarmaXP: (xp) => set({ karmaXP: xp }),
}));

export default useAuthStore;
