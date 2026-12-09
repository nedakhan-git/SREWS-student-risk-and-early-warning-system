'use client';

import { create } from 'zustand';
import { User, UserRole } from './types';
import { api } from './api';

interface AuthState {
  user: User | null;
  actualRole: UserRole | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  switchRole: (role: User['role']) => void;
  logout: () => void;
  initialize: () => void;
  fetchProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  actualRole: null,
  token: null,
  isLoading: true,

  login: (token: string, user: User) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('srews_token', token);
      localStorage.setItem('srews_user', JSON.stringify(user));
      localStorage.setItem('srews_actual_role', user.role);
    }
    set({ token, user, actualRole: user.role, isLoading: false });
  },

  switchRole: (role: User['role']) => {
    set((state) => {
      if (!state.user || state.actualRole !== 'admin') return state;
      const user = { ...state.user, role };
      if (typeof window !== 'undefined') {
        localStorage.setItem('srews_user', JSON.stringify(user));
      }
      return { user };
    });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('srews_token');
      localStorage.removeItem('srews_user');
      localStorage.removeItem('srews_actual_role');
    }
    set({ token: null, user: null, actualRole: null, isLoading: false });
  },

  initialize: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('srews_token');
      const userStr = localStorage.getItem('srews_user');
      const actualRole = localStorage.getItem('srews_actual_role') as UserRole | null;
      if (token && userStr) {
        try {
          const user = JSON.parse(userStr);
          set({ token, user, actualRole: actualRole || user.role, isLoading: false });
          return;
        } catch {
          localStorage.removeItem('srews_token');
          localStorage.removeItem('srews_user');
        }
      }
    }
    set({ token: null, user: null, actualRole: null, isLoading: false });
  },

  fetchProfile: async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        const canonicalUser: User = res.data.data;
        const state = get();
        // Admins can preview another role. Keep that view while refreshing
        // identity fields from the authenticated account on the server.
        const user = state.actualRole === 'admin' && state.user
          ? { ...canonicalUser, role: state.user.role }
          : canonicalUser;
        if (typeof window !== 'undefined') {
          localStorage.setItem('srews_user', JSON.stringify(user));
        }
        set({ user, actualRole: state.actualRole || canonicalUser.role });
      }
    } catch {
      // Ignored
    }
  },
}));
