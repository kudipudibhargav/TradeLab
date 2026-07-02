"use client";

import { useMarketStore } from "@/store/marketStore";
import { useChartStore } from "@/store/chartStore";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface FallbackTicker {
  id: string;
  name: string;
  category: string;
  price: number;
  change: number;
  decimals: number;
  symbol: string;
}

const FALLBACK_TICKERS: FallbackTicker[] = [
  { id: "nifty", name: "NIFTY 50", category: "index", price: 23512.45, change: 0.82, decimals: 2, symbol: "₹" },
  { id: "banknifty", name: "BANK NIFTY", category: "index", price: 51220.10, change: 1.24, decimals: 2, symbol: "₹" },
  { id: "sensex", name: "SENSEX", category: "index", price: 77310.80, change: 0.76, decimals: 2, symbol: "₹" },
  { id: "usdinr", name: "USD/INR", category: "forex", price: 83.54, change: 0.05, decimals: 4, symbol: "₹" },
  { id: "btc", name: "BTC/USD", category: "crypto", price: 61245.0, change: 3.42, decimals: 1, symbol: "$" },
  { id: "eth", name: "ETH/USD", category: "crypto", price: 3382.4, change: 2.15, decimals: 2, symbol: "$" },
  { id: "sol", name: "SOL/USD", category: "crypto", price: 138.65, change: 5.72, decimals: 2, symbol: "$" },
];

export default function LiveTicker() {
  const { prices } = useMarketStore();

  // Fallback to static mock list if websocket is not connected yet
  const displayItems = prices.length > 0 ? prices : FALLBACK_TICKERS;

  // Double list to allow seamless loop scrolling marquee
  const doubleDisplayItems = [...displayItems, ...displayItems];

  const handleSelectAsset = (ticker: any) => {
    const symbol = (ticker.ticker || ticker.id || "BTC").toUpperCase();
    useChartStore.getState().setActiveAsset(symbol);
    document.getElementById("charts")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="w-full border-y border-black/5 dark:border-white/5 bg-white/40 dark:bg-black/20 backdrop-blur-sm h-12 flex items-center overflow-hidden z-20 relative select-none">
      {/* Soft gradient covers for entrance/exit transitions */}
      <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

      <div className="flex animate-marquee hover:[animation-play-state:paused] whitespace-nowrap py-2">
        {doubleDisplayItems.map((ticker, index) => {
          const isUp = ticker.change >= 0;
          const formattedPrice = ticker.price.toLocaleString("en-US", {
            minimumFractionDigits: ticker.decimals,
            maximumFractionDigits: ticker.decimals,
          });

          // Flash classes based on live WebSocket tick status
          let flashClass = "text-zinc-900 dark:text-zinc-100";
          if ("tickStatus" in ticker) {
            if (ticker.tickStatus === "up") {
              flashClass = "text-emerald-500 bg-emerald-500/15 dark:bg-emerald-500/25 px-1.5 py-0.5 rounded transition-all duration-200";
            } else if (ticker.tickStatus === "down") {
              flashClass = "text-rose-500 bg-rose-500/15 dark:bg-rose-500/25 px-1.5 py-0.5 rounded transition-all duration-200";
            }
          }

          return (
            <div
              key={`${ticker.id}-${index}`}
              onClick={() => handleSelectAsset(ticker)}
              className="inline-flex items-center gap-2 mx-8 text-xs font-semibold cursor-pointer hover:opacity-85 transition-opacity"
            >
              {/* Category tag */}
              <span className="text-[9px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
                {ticker.category}
              </span>

              {/* Name */}
              <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                {ticker.name}
              </span>

              {/* Price */}
              <span className={`font-mono transition-all duration-300 ${flashClass}`}>
                {ticker.symbol}
                {formattedPrice}
              </span>

              {/* Change indicator */}
              <span
                className={`flex items-center text-[10px] font-mono ${
                  isUp ? "text-emerald-500" : "text-rose-500"
                }`}
              >
                {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                {Math.abs(ticker.change).toFixed(2)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
