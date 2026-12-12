"use client";

import { useState, useEffect } from "react";
import { useChartStore } from "@/store/chartStore";
import { useMarketStore } from "@/store/marketStore";
import { usePortfolioStore } from "@/store/portfolioStore";
import { useAuthStore } from "@/store/authStore";
import { useReplayStore } from "@/store/replayStore";
import apiClient from "@/services/apiClient";
import {
  MousePointer,
  Edit3,
  Square,
  Circle,
  Eye,
  EyeOff,
  Trash2,
} from "lucide-react";
import ChartCanvas from "./charts/ChartCanvas";
import RsiPanel from "./charts/RsiPanel";
import DrawingLayer from "./charts/DrawingLayer";
import { useResolvedTheme } from "@/hooks/useResolvedTheme";

interface Candle {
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

const FALLBACK_CANDLES: Candle[] = [
  { timestamp: "2026-06-29T10:00:00Z", open: 120, close: 125, high: 128, low: 118, volume: 45, ema: 122, rsi: 45 },
  { timestamp: "2026-06-29T10:05:00Z", open: 125, close: 122, high: 127, low: 121, volume: 30, ema: 123, rsi: 42 },
  { timestamp: "2026-06-29T10:10:00Z", open: 122, close: 129, high: 131, low: 120, volume: 60, ema: 125, rsi: 55 },
  { timestamp: "2026-06-29T10:15:00Z", open: 129, close: 135, high: 138, low: 128, volume: 75, ema: 129, rsi: 65 },
  { timestamp: "2026-06-29T10:20:00Z", open: 135, close: 132, high: 136, low: 130, volume: 40, ema: 130, rsi: 58 },
  { timestamp: "2026-06-29T10:25:00Z", open: 132, close: 138, high: 142, low: 131, volume: 55, ema: 133, rsi: 68 },
  { timestamp: "2026-06-29T10:30:00Z", open: 138, close: 145, high: 147, low: 137, volume: 80, ema: 138, rsi: 72 },
  { timestamp: "2026-06-29T10:35:00Z", open: 145, close: 140, high: 146, low: 138, volume: 50, ema: 139, rsi: 62 },
  { timestamp: "2026-06-29T10:40:00Z", open: 140, close: 142, high: 144, low: 139, volume: 35, ema: 140, rsi: 64 },
  { timestamp: "2026-06-29T10:45:00Z", open: 142, close: 149, high: 152, low: 141, volume: 90, ema: 143, rsi: 73 },
  { timestamp: "2026-06-29T10:50:00Z", open: 149, close: 146, high: 150, low: 145, volume: 40, ema: 144, rsi: 66 },
  { timestamp: "2026-06-29T10:55:00Z", open: 146, close: 153, high: 155, low: 144, volume: 65, ema: 147, rsi: 74 },
  { timestamp: "2026-06-29T11:00:00Z", open: 153, close: 158, high: 162, low: 152, volume: 85, ema: 151, rsi: 78 },
];

export default function ChartsPreview() {
  const {
    activeAsset,
    timeframe,
    chartType,
    showEMA,
    showSMA,
    showBollinger,
    showRSI,
    activeDrawingTool,
    setActiveAsset,
    setTimeframe,
    setChartType,
    toggleEMA,
    toggleSMA,
    toggleBollinger,
    toggleRSI,
    setActiveDrawingTool,
    clearDrawings,
  } = useChartStore();

  const { prices } = useMarketStore();
  const { isAuthenticated } = useAuthStore();
  const { placeOrder, isLoading: isTradeLoading } = usePortfolioStore();

  // Replay Mode central state link
  const { isReplayActive, replayCandles, replayIndex } = useReplayStore();

  // Canvas colours must follow the active theme
  const theme = useResolvedTheme();

  const [candles, setCandles] = useState<Candle[]>(FALLBACK_CANDLES);
  const [orderType, setOrderType] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState(50);
  const [orderClass, setOrderClass] = useState<"MARKET" | "LIMIT" | "STOP_LOSS">("MARKET");
  const [triggerPrice, setTriggerPrice] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);

  // 1. Fetch historical data series when asset or timeframe changes
  useEffect(() => {
    // If Replay Mode is active, bypass normal chart fetching
    if (isReplayActive) return;

    const fetchHistory = async () => {
      setIsLoading(true);
      try {
        const response = await apiClient.get(`/charts/history`, {
          params: { ticker: activeAsset, timeframe },
        });

        // Map DTOs to local candle shape
        const mapped: Candle[] = response.data.map((c: any) => ({
          timestamp: c.timestamp,
          open: Number(c.open),
          high: Number(c.high),
          low: Number(c.low),
          close: Number(c.close),
          volume: Number(c.volume),
          sma: c.sma ? Number(c.sma) : undefined,
          ema: c.ema ? Number(c.ema) : undefined,
          bbUpper: c.bbUpper ? Number(c.bbUpper) : undefined,
          bbMiddle: c.bbMiddle ? Number(c.bbMiddle) : undefined,
          bbLower: c.bbLower ? Number(c.bbLower) : undefined,
          rsi: c.rsi ? Number(c.rsi) : undefined,
        }));

        setCandles(mapped);

        // Initialize trigger price value
        if (mapped.length > 0) {
          setTriggerPrice(mapped[mapped.length - 1].close);
        }
      } catch (err) {
        console.warn("REST charting endpoint offline. Loading fallback data.");
        // Modify fallback data prices based on asset selection for realistic UI
        const base = activeAsset === "BTC" ? 61000 : activeAsset === "SOL" ? 138 : 23500;
        const scale = base / 140;
        const scaledCandles = FALLBACK_CANDLES.map((c) => ({
          ...c,
          open: c.open * scale,
          close: c.close * scale,
          high: c.high * scale,
          low: c.low * scale,
          volume: c.volume * scale,
          ema: c.ema ? c.ema * scale : undefined,
        }));
        setCandles(scaledCandles);
        setTriggerPrice(scaledCandles[scaledCandles.length - 1].close);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [activeAsset, timeframe, isReplayActive]);

  // 2. Stream WebSocket live price ticks into the last candle close on-the-fly!
  useEffect(() => {
    if (candles.length === 0 || isReplayActive) return;

    // Find the latest price update for our activeAsset from the global market store
    const liveAsset = prices.find(
      (p) => p.ticker.toUpperCase() === activeAsset.toUpperCase() || p.id.toUpperCase() === activeAsset.toUpperCase()
    );

    if (liveAsset) {
      setCandles((prevCandles) => {
        if (prevCandles.length === 0) return prevCandles;
        const lastIdx = prevCandles.length - 1;
        const lastCandle = prevCandles[lastIdx];

        // Only update if the price has actually changed to prevent unneeded renders
        if (lastCandle.close === liveAsset.price) return prevCandles;

        const updatedLastCandle = {
          ...lastCandle,
          close: liveAsset.price,
          high: Math.max(lastCandle.high, liveAsset.price),
          low: Math.min(lastCandle.low, liveAsset.price),
        };

        const nextCandles = [...prevCandles];
        nextCandles[lastIdx] = updatedLastCandle;
        return nextCandles;
      });
    }
  }, [prices, activeAsset, isReplayActive]);

  // Derive active candles list to render (syncs with Replay engine candle-by-candle)
  const activeCandlesToRender = isReplayActive
    ? (replayCandles.slice(0, replayIndex) as Candle[])
    : candles;

  const activeAssetSymbol = activeAsset === "BTC" || activeAsset === "SOL" ? "$" : "\u20b9";
  const activeCandlePrice = activeCandlesToRender.length > 0 ? activeCandlesToRender[activeCandlesToRender.length - 1].close : 0;

  // Handle Order Submit
  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      alert("Session Unauthenticated. Please Sign In to start paper trading!");
      return;
    }

    try {
      await placeOrder({
        ticker: activeAsset,
        side: orderType.toUpperCase(),
        type: orderClass,
        quantity,
        price: orderClass === "MARKET" ? null : triggerPrice,
      });
      alert(`Order Placed Successfully! ${orderType.toUpperCase()} ${quantity} shares of ${activeAsset} (${orderClass})`);
    } catch (err: any) {
      alert(err.message || "Failed to submit order.");
    }
  };

  const drawingTools = [
    { id: "cursor", icon: MousePointer, label: "Cursor" },
    { id: "trendline", icon: Edit3, label: "Trendline" },
    { id: "rectangle", icon: Square, label: "Rectangle" },
    { id: "circle", icon: Circle, label: "Circle" },
  ] as const;

  return (
    <section id="charts" className="py-24 relative overflow-hidden bg-white dark:bg-zinc-950/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-3">
            Live Charting
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-b from-zinc-950 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
            Interactive Drawing & Technical Indicators
          </h3>
          <p className="mt-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            A comprehensive charting terminal synchronized with our WebSocket feed. Toggle technical indicators or draw custom trendlines.
          </p>
        </div>

        {/* Dashboard Frame */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 glass-panel p-4 sm:p-6 rounded-3xl shadow-2xl relative border border-zinc-200/60 dark:border-zinc-800/50">

          {/* 1. Left Drawing Toolbar */}
          <div className="lg:col-span-1 flex lg:flex-col items-center justify-center lg:justify-start gap-3 border-r border-zinc-200 dark:border-zinc-800/80 pr-0 lg:pr-4 pb-4 lg:pb-0">
            <span className="hidden lg:block text-[8px] font-bold tracking-widest uppercase text-zinc-400 font-mono mb-2">
              Tools
            </span>
            {drawingTools.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveDrawingTool(t.id)}
                  className={`p-2.5 rounded-xl transition-all duration-300 cursor-pointer ${
                    activeDrawingTool === t.id
                      ? "bg-indigo-600 dark:bg-indigo-500 text-white shadow-md shadow-indigo-650/10"
                      : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-indigo-500"
                  }`}
                  title={t.label}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </button>
              );
            })}

            <div className="w-px h-6 lg:w-6 lg:h-px bg-zinc-200 dark:bg-zinc-800/80 my-1" />

            {/* Clear button */}
            <button
              onClick={clearDrawings}
              className="p-2.5 rounded-xl text-zinc-500 dark:text-zinc-400 hover:bg-rose-500/10 dark:hover:bg-rose-500/20 hover:text-rose-500 transition-all duration-300 cursor-pointer"
              title="Clear drawings"
            >
              <Trash2 className="w-[18px] h-[18px]" />
            </button>
          </div>

          {/* 2. Main Terminal Panel */}
          <div className="lg:col-span-8 flex flex-col gap-4">

            {/* Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between border-b border-zinc-200 dark:border-zinc-800/80 pb-3.5 gap-3 select-none">

              {/* Asset and Timeframes selection */}
              <div className="flex items-center gap-2.5">
                <select
                  value={activeAsset}
                  onChange={(e) => setActiveAsset(e.target.value)}
                  disabled={isReplayActive}
                  className="bg-zinc-100 dark:bg-black/35 border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 rounded-xl text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:opacity-50"
                >
                  <option value="NIFTY">NIFTY 50</option>
                  <option value="BANKNIFTY">BANK NIFTY</option>
                  <option value="SENSEX">SENSEX</option>
                  <option value="USDINR">USD/INR</option>
                  <option value="BTC">BTC/USD</option>
                  <option value="SOL">SOL/USD</option>
                </select>

                <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

                {/* Timeframe selector */}
                <div className="flex bg-zinc-100 dark:bg-black/35 border border-zinc-200 dark:border-zinc-800 p-0.5 rounded-xl">
                  {(["1m", "5m", "15m", "1h", "1d"] as const).map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setTimeframe(tf)}
                      disabled={isReplayActive}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase transition-all duration-200 disabled:opacity-50 ${
                        timeframe === tf
                          ? "bg-white dark:bg-zinc-800 text-indigo-600 dark:text-white shadow-sm"
                          : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>

                <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

                {/* Chart type selection */}
                <div className="flex bg-zinc-100 dark:bg-black/35 border border-zinc-200 dark:border-zinc-800 p-0.5 rounded-xl">
                  {(["candle", "line", "area"] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => setChartType(type)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all duration-200 ${
                        chartType === type
                          ? "bg-white dark:bg-zinc-800 text-indigo-600 dark:text-white shadow-sm"
                          : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Indicator toggle buttons */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={toggleEMA}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all duration-200 ${
                    showEMA
                      ? "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400"
                      : "text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  }`}
                >
                  {showEMA ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  EMA
                </button>

                <button
                  onClick={toggleSMA}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all duration-200 ${
                    showSMA
                      ? "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400"
                      : "text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  }`}
                >
                  {showSMA ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  SMA
                </button>

                <button
                  onClick={toggleBollinger}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all duration-200 ${
                    showBollinger
                      ? "bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400"
                      : "text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  }`}
                >
                  {showBollinger ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  Bollinger
                </button>

                <button
                  onClick={toggleRSI}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all duration-200 ${
                    showRSI
                      ? "bg-purple-500/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400"
                      : "text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  }`}
                >
                  {showRSI ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  RSI
                </button>
              </div>

            </div>

            {/* Combined canvas chart & drawing overlays */}
            <div className="relative border border-zinc-200/50 dark:border-zinc-800/40 bg-zinc-500/[0.02] dark:bg-black/30 rounded-2xl overflow-hidden flex flex-col items-stretch">

              {/* Spinner loader during data fetches */}
              {isLoading && (
                <div className="absolute inset-0 bg-background/50 dark:bg-[#030712]/50 backdrop-blur-sm flex items-center justify-center z-40">
                  <span className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {/* Top main prices graph */}
              <div className="h-[240px] w-full relative">
                <ChartCanvas candles={activeCandlesToRender} theme={theme} />

                {/* SVG drawings overlay */}
                <DrawingLayer />
              </div>

              {/* Bottom oscillator sub-panel */}
              {showRSI && (
                <div className="h-[80px] w-full border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-500/[0.01]">
                  <RsiPanel candles={activeCandlesToRender} theme={theme} />
                </div>
              )}

            </div>

          </div>

          {/* 3. Right Quick Order Sidebar */}
          <div className="lg:col-span-3 border-l border-zinc-200 dark:border-zinc-800/80 pl-0 lg:pl-6 flex flex-col gap-4">
            <span className="text-[10px] font-bold tracking-widest uppercase text-zinc-400 font-mono">
              Quick Order Entry
            </span>

            {/* Buy / Sell buttons */}
            <div className="grid grid-cols-2 gap-2 bg-zinc-100 dark:bg-black/40 p-1 rounded-xl">
              <button
                onClick={() => setOrderType("buy")}
                disabled={isReplayActive}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  orderType === "buy"
                    ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/10"
                    : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
                }`}
              >
                BUY
              </button>
              <button
                onClick={() => setOrderType("sell")}
                disabled={isReplayActive}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  orderType === "sell"
                    ? "bg-rose-500 text-white shadow-md shadow-rose-500/10"
                    : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
                }`}
              >
                SELL
              </button>
            </div>

            {/* Inputs fields */}
            <div className="flex flex-col gap-3.5">
              <div>
                <label className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
                  Order Type
                </label>
                <select
                  value={orderClass}
                  onChange={(e) => setOrderClass(e.target.value as "MARKET" | "LIMIT" | "STOP_LOSS")}
                  disabled={isReplayActive}
                  className="w-full bg-zinc-100 dark:bg-black/35 border border-zinc-200 dark:border-zinc-800 px-3 py-2.5 rounded-xl text-xs font-semibold focus:outline-none disabled:opacity-50"
                >
                  <option value="MARKET">Market Order</option>
                  <option value="LIMIT">Limit Order</option>
                  <option value="STOP_LOSS">Stop Loss</option>
                </select>
              </div>

              {/* Conditional Target Price Field for Limit / Stop orders */}
              {orderClass !== "MARKET" && (
                <div>
                  <label className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
                    Target Price ({activeAssetSymbol})
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={triggerPrice}
                    onChange={(e) => setTriggerPrice(Number(e.target.value))}
                    disabled={isReplayActive}
                    className="w-full bg-zinc-100 dark:bg-black/35 border border-zinc-200 dark:border-zinc-800 px-3 py-2.5 rounded-xl text-xs font-mono font-semibold focus:outline-none disabled:opacity-50"
                  />
                </div>
              )}

              <div>
                <label className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
                  Quantity
                </label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  disabled={isReplayActive}
                  className="w-full bg-zinc-100 dark:bg-black/35 border border-zinc-200 dark:border-zinc-800 px-3 py-2.5 rounded-xl text-xs font-mono font-semibold focus:outline-none disabled:opacity-50"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[9px] text-zinc-400 uppercase tracking-wider mb-1">
                  <span>Current Price</span>
                  <span className="font-mono text-zinc-700 dark:text-zinc-200 font-bold">
                    {activeAssetSymbol}
                    {activeCandlePrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[9px] text-zinc-400 uppercase tracking-wider">
                  <span>Estimated Value</span>
                  <span className="font-mono text-zinc-700 dark:text-zinc-200 font-bold">
                    {activeAssetSymbol}
                    {(quantity * (orderClass === "MARKET" ? activeCandlePrice : triggerPrice)).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={isTradeLoading || isReplayActive}
                className={`w-full py-3.5 rounded-2xl text-xs font-bold text-white shadow-lg active:scale-98 transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  orderType === "buy"
                    ? "bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/10"
                    : "bg-rose-500 hover:bg-rose-400 shadow-rose-500/10"
                }`}
              >
                {isReplayActive
                  ? "Disabled in Replay Mode"
                  : isTradeLoading
                  ? "Placing..."
                  : `Place ${orderType.toUpperCase()} Paper Order`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
