import React, { useContext, useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { queryClient } from '../src/lib/query-client';
import { AuthContext, AuthProvider } from '../src/providers/auth-provider';
import { ThemeProvider } from '../src/providers/theme-provider';
import { useOnboardingStore } from '../src/stores/onboarding-store';

function RootNavigator() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useContext(AuthContext);
  const hasCompletedOnboarding = useOnboardingStore((s) => s.hasCompletedOnboarding);

  useEffect(() => {
    if (isLoading) return;
    if (!hasCompletedOnboarding) {
      router.replace('/(onboarding)');
    } else if (isAuthenticated) {
      router.replace('/(app)');
    } else {
      router.replace('/(auth)');
    }
  }, [hasCompletedOnboarding, isAuthenticated, isLoading]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animationEnabled: true,
      }}
    >
      <Stack.Screen
        name="(onboarding)"
        options={{
          animationEnabled: false,
        }}
      />
      <Stack.Screen
        name="(auth)"
        options={{
          animationEnabled: false,
        }}
      />
      <Stack.Screen
        name="(app)"
        options={{
          animationEnabled: false,
        }}
      />
      <Stack.Screen name="anamnese" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ThemeProvider>
            <RootNavigator />
          </ThemeProvider>
        </AuthProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
