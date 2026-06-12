import { create } from "zustand";
import api from "../services/api";
import { User } from "../types";
import { connectSocket, disconnectSocket } from "../services/socket";

interface AuthStore {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    displayName: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
  setToken: (token: string) => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  accessToken: localStorage.getItem("accessToken"),
  isAuthenticated: false,
  isLoading: true,

  login: async (email: string, password: string) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("accessToken", data.accessToken);
    connectSocket(data.accessToken);
    set({
      user: data.user,
      accessToken: data.accessToken,
      isAuthenticated: true,
    });
  },

  register: async (email: string, password: string, displayName: string) => {
    const { data } = await api.post("/auth/register", {
      email,
      password,
      displayName,
    });
    localStorage.setItem("accessToken", data.accessToken);
    connectSocket(data.accessToken);
    set({
      user: data.user,
      accessToken: data.accessToken,
      isAuthenticated: true,
    });
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Continue with local cleanup even if server fails
    }
    localStorage.removeItem("accessToken");
    disconnectSocket();
    set({ user: null, accessToken: null, isAuthenticated: false });
  },

  setToken: (token: string) => {
    localStorage.setItem("accessToken", token);
    set({ accessToken: token });
  },

  checkAuth: async () => {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        set({ isLoading: false });
        return;
      }
      const { data } = await api.get("/auth/me");
      connectSocket(token);
      set({ user: data.user, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem("accessToken");
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
