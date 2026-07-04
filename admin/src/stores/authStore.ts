import { create } from 'zustand';
import { authService, AdminAccessDeniedError, RateLimitError } from '@/services/authService';
import type { User } from '@/types/auth';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isAuthenticated: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      await authService.login({ email, password });
      const user = await authService.fetchAuthorizedUser();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error: unknown) {
      authService.clearTokens();
      const message =
        error instanceof AdminAccessDeniedError
          ? error.message
          : error instanceof RateLimitError
            ? error.message
            : (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
              'فشل تسجيل الدخول';
      set({ error: message, isLoading: false, isAuthenticated: false, user: null });
      throw error;
    }
  },

  logout: async () => {
    try {
      await authService.logout();
    } finally {
      set({ user: null, isAuthenticated: false, error: null });
    }
  },

  checkAuth: async () => {
    if (!authService.hasToken()) {
      set({ user: null, isAuthenticated: false });
      return;
    }
    set({ isLoading: true });
    try {
      const user = await authService.fetchAuthorizedUser();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      authService.clearTokens();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
