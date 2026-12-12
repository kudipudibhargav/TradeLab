"use client";

import { create } from "zustand";
import apiClient from "@/services/apiClient";

export interface User {
  name: string;
  email: string;
  walletBalance: number;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (credentials: { name: string; email: string; password: string }) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  initializeAuth: () => void;
  updateWalletBalance: (balance: number) => void;
  clearError: () => void;
}

/** Avoid registering the logout listener more than once per page load. */
let authLogoutListenerAttached = false;

export const useAuthStore = create<AuthState>((set, get) => {
  // Listen to global logout event dispatched by the axios interceptor
  if (typeof window !== "undefined" && !authLogoutListenerAttached) {
    authLogoutListenerAttached = true;
    window.addEventListener("auth-logout", () => {
      set({ user: null, isAuthenticated: false, error: "Session expired. Please log in again." });
    });
  }

  return {
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,

    initializeAuth: () => {
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("accessToken");
        const savedUser = localStorage.getItem("user");
        if (token && savedUser) {
          try {
            set({
              user: JSON.parse(savedUser),
              isAuthenticated: true,
            });
          } catch (e) {
            localStorage.removeItem("accessToken");
            localStorage.removeItem("user");
          }
        }
      }
    },

    login: async (credentials) => {
      set({ isLoading: true, error: null });
      try {
        const response = await apiClient.post("/auth/login", credentials);
        const { accessToken, email, name, walletBalance } = response.data;

        const loggedUser: User = { name, email, walletBalance: Number(walletBalance) };

        if (typeof window !== "undefined") {
          localStorage.setItem("accessToken", accessToken);
          localStorage.setItem("user", JSON.stringify(loggedUser));
        }

        set({
          user: loggedUser,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (err: any) {
        set({
          error: err.response?.data?.message || "Invalid credentials. Please try again.",
          isLoading: false,
        });
        throw err;
      }
    },

    register: async (credentials) => {
      set({ isLoading: true, error: null });
      try {
        await apiClient.post("/auth/register", credentials);
        set({ isLoading: false });
      } catch (err: any) {
        set({
          error: err.response?.data?.message || "Registration failed. Try a different email.",
          isLoading: false,
        });
        throw err;
      }
    },

    loginWithGoogle: async () => {
      set({ isLoading: true, error: null });
      try {
        const response = await apiClient.post("/auth/google", {
          googleId: "sandbox-google-id",
          email: "sandbox.google@tradelab.com",
          name: "Google Sandbox User",
        });
        const { accessToken, email, name, walletBalance } = response.data;

        const loggedUser: User = { name, email, walletBalance: Number(walletBalance) };

        if (typeof window !== "undefined") {
          localStorage.setItem("accessToken", accessToken);
          localStorage.setItem("user", JSON.stringify(loggedUser));
        }

        set({
          user: loggedUser,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (err: any) {
        set({
          error: err.response?.data?.message || "Google login failed.",
          isLoading: false,
        });
        throw err;
      }
    },

    logout: async () => {
      set({ isLoading: true, error: null });
      try {
        await apiClient.post("/auth/logout");
      } catch (err) {
        // Continue logout even if the server call fails
      } finally {
        if (typeof window !== "undefined") {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("user");
        }
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    },

    updateWalletBalance: (balance) => {
      const currentUser = get().user;
      if (currentUser) {
        const updatedUser = { ...currentUser, walletBalance: balance };
        if (typeof window !== "undefined") {
          localStorage.setItem("user", JSON.stringify(updatedUser));
        }
        set({ user: updatedUser });
      }
    },

    clearError: () => set({ error: null }),
  };
});
