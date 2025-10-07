import React, { createContext, useContext, useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { login, register, getProfile } from '../api/authApi';
import type { AuthResponse, User, RegisterData, LoginData } from '../api/authApi';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const queryClient = useQueryClient();

  // Using httpOnly cookies for auth; no token in JS

  // Query to get user profile - run when we have no user; cookie presence decides auth
  const { data: profile, isLoading: isProfileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
    enabled: !user,
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (profile) {
      setUser(profile);
    }
  }, [profile]);

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (data: AuthResponse) => {
      // Cookie is set by server; store user from response
      setUser(data.user);
      // Optionally refetch profile to confirm cookie-based auth
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (error: any) => {
      console.error('Login error:', error);
      setUser(null);
    },
  });

  const registerMutation = useMutation({
    mutationFn: register,
    onSuccess: (data: AuthResponse) => {
      setUser(data.user);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (error: any) => {
      console.error('Register error:', error);
      setUser(null);
    },
  });

  const handleLogin = async (data: LoginData) => {
    await loginMutation.mutateAsync(data);
  };

  const handleRegister = async (data: RegisterData) => {
    await registerMutation.mutateAsync(data);
  };

  const logout = () => {
    // If you add a frontend call to /auth/logout, trigger it here.
    setUser(null);
    queryClient.clear();
  };

  const isLoading = isProfileLoading || loginMutation.isPending || registerMutation.isPending;

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login: handleLogin,
    register: handleRegister,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
