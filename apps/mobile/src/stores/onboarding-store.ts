import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';

interface OnboardingState {
  hasCompletedOnboarding: boolean;
  currentStep: number;
  setCompletedOnboarding: (completed: boolean) => void;
  setCurrentStep: (step: number) => void;
}

const secureStoreAdapter = createJSONStorage(() => ({
  getItem: (name: string) => SecureStore.getItemAsync(name),
  setItem: (name: string, value: string) => SecureStore.setItemAsync(name, value),
  removeItem: (name: string) => SecureStore.deleteItemAsync(name),
}));

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      hasCompletedOnboarding: false,
      currentStep: 0,
      setCompletedOnboarding: (completed) => set({ hasCompletedOnboarding: completed }),
      setCurrentStep: (step) => set({ currentStep: step }),
    }),
    {
      name: 'onboarding',
      storage: secureStoreAdapter,
    }
  )
);
