import { create } from "zustand";

export interface DrawingItem {
  id: string;
  type: "trendline" | "rectangle" | "circle";
  // Coordinates are stored relative to chart width/height (0.0 to 1.0)
  // so they scale correctly when the canvas resizes!
  points: { x: number; y: number }[];
  color: string;
}

interface ChartState {
  activeAsset: string;
  timeframe: string;
  chartType: "candle" | "line" | "area";
  showEMA: boolean;
  showSMA: boolean;
  showBollinger: boolean;
  showRSI: boolean;
  activeDrawingTool: "cursor" | "trendline" | "rectangle" | "circle";
  drawings: DrawingItem[];
  
  setActiveAsset: (asset: string) => void;
  setTimeframe: (tf: string) => void;
  setChartType: (type: "candle" | "line" | "area") => void;
  toggleEMA: () => void;
  toggleSMA: () => void;
  toggleBollinger: () => void;
  toggleRSI: () => void;
  setActiveDrawingTool: (tool: "cursor" | "trendline" | "rectangle" | "circle") => void;
  addDrawing: (item: DrawingItem) => void;
  clearDrawings: () => void;
}

export const useChartStore = create<ChartState>((set) => ({
  activeAsset: "NIFTY",
  timeframe: "5m",
  chartType: "candle",
  showEMA: true,
  showSMA: false,
  showBollinger: false,
  showRSI: true,
  activeDrawingTool: "cursor",
  drawings: [],

  setActiveAsset: (asset) => set({ activeAsset: asset }),
  setTimeframe: (tf) => set({ timeframe: tf }),
  setChartType: (type) => set({ chartType: type }),
  toggleEMA: () => set((state) => ({ showEMA: !state.showEMA })),
  toggleSMA: () => set((state) => ({ showSMA: !state.showSMA })),
  toggleBollinger: () => set((state) => ({ showBollinger: !state.showBollinger })),
  toggleRSI: () => set((state) => ({ showRSI: !state.showRSI })),
  setActiveDrawingTool: (tool) => set({ activeDrawingTool: tool }),
  
  addDrawing: (item) => set((state) => ({ drawings: [...state.drawings, item] })),
  clearDrawings: () => set({ drawings: [] }),
}));
