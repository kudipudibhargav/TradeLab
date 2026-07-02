import { create } from "zustand";
import apiClient from "@/services/apiClient";
import { useAuthStore } from "./authStore";

export interface PositionItem {
  id: number;
  ticker: string;
  quantity: number;
  averagePrice: number;
  realizedPnL: number;
  timestamp: string;
}

export interface OrderItem {
  id: number;
  ticker: string;
  side: "BUY" | "SELL";
  type: "MARKET" | "LIMIT" | "STOP_LOSS";
  quantity: number;
  price: number;
  status: "PENDING" | "FILLED" | "CANCELLED";
  timestamp: string;
}

interface PortfolioState {
  positions: PositionItem[];
  orders: OrderItem[];
  isLoading: boolean;
  error: string | null;

  fetchPortfolio: () => Promise<void>;
  placeOrder: (req: {
    ticker: string;
    side: string;
    type: string;
    quantity: number;
    price: number | null;
  }) => Promise<void>;
  cancelOrder: (orderId: number) => Promise<void>;
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  positions: [],
  orders: [],
  isLoading: false,
  error: null,

  fetchPortfolio: async () => {
    // If not authenticated, skip fetches to prevent console logs noise
    if (!useAuthStore.getState().isAuthenticated) return;

    set({ isLoading: true, error: null });
    try {
      const [posRes, ordRes] = await Promise.all([
        apiClient.get<PositionItem[]>("/trade/positions"),
        apiClient.get<OrderItem[]>("/trade/orders"),
      ]);

      set({
        positions: posRes.data,
        orders: ordRes.data,
        isLoading: false,
      });

      // Synchronize wallet balances inside the authStore
      await useAuthStore.getState().initializeAuth();
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to load portfolio details",
        isLoading: false,
      });
    }
  },

  placeOrder: async (req) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.post("/trade/order", req);
      // Refresh holdings
      await get().fetchPortfolio();
    } catch (err: any) {
      const errMsg = err.response?.data?.message || "Order placement failed";
      set({ error: errMsg, isLoading: false });
      throw new Error(errMsg);
    }
  },

  cancelOrder: async (orderId) => {
    set({ isLoading: true, error: null });
    try {
      await apiClient.delete(`/trade/order/${orderId}`);
      // Refresh holdings
      await get().fetchPortfolio();
    } catch (err: any) {
      const errMsg = err.response?.data?.message || "Cancellation failed";
      set({ error: errMsg, isLoading: false });
      throw new Error(errMsg);
    }
  },
}));
