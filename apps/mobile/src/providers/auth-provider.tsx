import React, { createContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

export interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  token?: string;
  refreshToken?: string;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthContextType>({
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    async function checkAuth() {
      try {
        const token = await SecureStore.getItemAsync('auth_token');
        setState({
          isAuthenticated: !!token,
          isLoading: false,
          token: token ?? undefined,
        });
      } catch (error) {
        setState({
          isAuthenticated: false,
          isLoading: false,
        });
      }
    }

    checkAuth();
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}
