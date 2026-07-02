import { create } from "zustand";

export interface AssetPrice {
  id: string;
  name: string;
  category: "indian" | "forex" | "crypto";
  ticker: string;
  price: number;
  change: number;
  volume: string;
  sparkline: number[];
  decimals: number;
  symbol: string;
  tickStatus?: "up" | "down" | "none";
}

interface MarketState {
  prices: AssetPrice[];
  isConnected: boolean;
  lastUpdated: number;
  updatePrices: (newPrices: AssetPrice[]) => void;
  setConnected: (connected: boolean) => void;
}

export const useMarketStore = create<MarketState>((set, get) => ({
  prices: [],
  isConnected: false,
  lastUpdated: Date.now(),

  updatePrices: (newPrices) => {
    const currentPrices = get().prices;
    
    // Map new prices and compare to determine flash tick status (up/down/none)
    const pricesWithTicks = newPrices.map((newAsset) => {
      const oldAsset = currentPrices.find((p) => p.id === newAsset.id);
      
      let tickStatus: "up" | "down" | "none" = "none";
      if (oldAsset) {
        if (newAsset.price > oldAsset.price) {
          tickStatus = "up";
        } else if (newAsset.price < oldAsset.price) {
          tickStatus = "down";
        }
      }

      return {
        ...newAsset,
        tickStatus,
      };
    });

    set({
      prices: pricesWithTicks,
      lastUpdated: Date.now(),
    });
  },

  setConnected: (connected) => set({ isConnected: connected }),
}));
