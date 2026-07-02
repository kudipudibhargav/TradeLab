import { create } from "zustand";
import apiClient from "@/services/apiClient";

export interface ReplayCandle {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  sma?: number;
  ema?: number;
  bbUpper?: number;
  bbMiddle?: number;
  bbLower?: number;
  rsi?: number;
}

export interface BacktestTrade {
  id: number;
  timestamp: string;
  action: "BUY" | "SELL";
  price: number;
  quantity: number;
  pnl: number;
}

export interface BacktestReport {
  totalReturn: number;
  winRate: number;
  maxDrawdown: number;
  profitFactor: number;
  totalTrades: number;
  equityCurve: number[];
  trades: BacktestTrade[];
}

interface ReplayState {
  isReplayActive: boolean;
  replayTicker: string;
  replayCandles: ReplayCandle[];
  replayIndex: number;
  playbackSpeed: number; // 1, 2, 5, 10
  isPlaying: boolean;

  backtestReport: BacktestReport | null;
  isLoading: boolean;
  error: string | null;

  startReplay: (ticker: string, timeframe: string) => Promise<void>;
  stopReplay: () => void;
  play: () => void;
  pause: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  setPlaybackSpeed: (speed: number) => void;
  setReplayIndex: (idx: number) => void;
  runBacktest: (ticker: string, timeframe: string, strategy: string) => Promise<void>;
  clearBacktest: () => void;
}

export const useReplayStore = create<ReplayState>((set, get) => ({
  isReplayActive: false,
  replayTicker: "BTC",
  replayCandles: [],
  replayIndex: 20,
  playbackSpeed: 1,
  isPlaying: false,

  backtestReport: null,
  isLoading: false,
  error: null,

  startReplay: async (ticker, timeframe) => {
    set({ isLoading: true, error: null, isPlaying: false });
    try {
      const res = await apiClient.get<ReplayCandle[]>("/replay/candles", {
        params: { ticker, timeframe },
      });
      set({
        replayTicker: ticker,
        replayCandles: res.data,
        replayIndex: 20, // Start with first 20 wicks visible
        isReplayActive: true,
        isLoading: false,
      });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Failed to load replay wicks",
        isLoading: false,
      });
    }
  },

  stopReplay: () => {
    set({
      isReplayActive: false,
      isPlaying: false,
      replayCandles: [],
      replayIndex: 20,
    });
  },

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  
  stepForward: () => {
    const { replayIndex, replayCandles } = get();
    if (replayIndex < replayCandles.length - 1) {
      set({ replayIndex: replayIndex + 1 });
    } else {
      set({ isPlaying: false }); // Stop at the end
    }
  },

  stepBackward: () => {
    const { replayIndex } = get();
    if (replayIndex > 20) {
      set({ replayIndex: replayIndex - 1 });
    }
  },

  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
  setReplayIndex: (idx) => set({ replayIndex: idx }),

  runBacktest: async (ticker, timeframe, strategy) => {
    set({ isLoading: true, error: null });
    try {
      const res = await apiClient.post<BacktestReport>("/backtest/run", {
        ticker,
        timeframe,
        strategy,
      });
      set({ backtestReport: res.data, isLoading: false });
    } catch (err: any) {
      set({
        error: err.response?.data?.message || "Backtest execution failed",
        isLoading: false,
      });
    }
  },

  clearBacktest: () => set({ backtestReport: null }),
}));
