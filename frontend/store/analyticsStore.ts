import { create } from "zustand";
import apiClient from "@/services/apiClient";
import { useAuthStore } from "./authStore";

export interface CategoryPercentage {
  category: string;
  percentage: number;
  tradeCount: number;
}

export interface AnalyticsResponse {
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdown: number;
  profitFactor: number;
  winRate: number;
  totalTrades: number;
  averageWin: number;
  averageLoss: number;
  categoryMix: CategoryPercentage[];
  equityTimeline: number[];
}

interface AnalyticsState {
  metrics: AnalyticsResponse | null;
  isLoading: boolean;
  error: string | null;
  fetchAnalytics: () => Promise<void>;
}

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  metrics: null,
  isLoading: false,
  error: null,

  fetchAnalytics: async () => {
    // Skip if not logged in
    if (!useAuthStore.getState().isAuthenticated) return;

    set({ isLoading: true, error: null });
    try {
      const res = await apiClient.get<AnalyticsResponse>("/analytics/metrics");
      set({ metrics: res.data, isLoading: false });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to load analytics metrics",
        isLoading: false,
      });
    }
  },
}));
