import { create } from "zustand";

import { authApi } from "@/api/auth";
import { setUnauthorizedHandler } from "@/lib/api";
import { getToken, setToken } from "@/lib/token";
import type { User } from "@/lib/types";

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  initialized: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => void;
  loadUser: () => Promise<void>;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: getToken(),
  loading: false,
  initialized: false,
  isAuthenticated: Boolean(getToken()),

  login: async (email, password) => {
    const { access_token } = await authApi.login({ email, password });
    setToken(access_token);
    set({ token: access_token, isAuthenticated: true });
    await get().loadUser();
  },

  register: async (email, password, fullName) => {
    const { access_token } = await authApi.register({
      email,
      password,
      full_name: fullName,
    });
    setToken(access_token);
    set({ token: access_token, isAuthenticated: true });
    await get().loadUser();
  },

  logout: () => {
    setToken(null);
    set({ token: null, user: null, isAuthenticated: false });
  },

  loadUser: async () => {
    if (!getToken()) {
      set({ initialized: true, isAuthenticated: false, user: null });
      return;
    }
    set({ loading: true });
    try {
      const user = await authApi.me();
      set({ user, isAuthenticated: true });
    } catch {
      setToken(null);
      set({ user: null, token: null, isAuthenticated: false });
    } finally {
      set({ loading: false, initialized: true });
    }
  },

  setUser: (user) => set({ user }),
}));

setUnauthorizedHandler(() => {
  const state = useAuthStore.getState();
  if (state.isAuthenticated || state.user) {
    state.logout();
  }
});
