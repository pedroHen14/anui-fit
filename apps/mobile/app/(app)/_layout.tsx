import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useAuth } from '../../src/hooks/use-auth';

export default function AppLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Redirect to auth will be handled by root layout
    }
  }, [isAuthenticated, isLoading]);

  if (isLoading) {
    return null; // Loading state handled by root layout
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animationEnabled: false,
      }}
    >
      <Stack.Screen
        name="(tabs)"
        options={{
          animationEnabled: false,
        }}
      />
      <Stack.Screen
        name="chat"
        options={{
          presentation: 'modal',
        }}
      />
      <Stack.Screen name="plans" />
    </Stack>
  );
}
