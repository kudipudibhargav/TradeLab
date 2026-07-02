"use client";

import { useState } from "react";
import { useMarketStore, AssetPrice } from "@/store/marketStore";
import { useChartStore } from "@/store/chartStore";
import { Search, TrendingUp, TrendingDown, ArrowRight } from "lucide-react";

const FALLBACK_MARKETS: AssetPrice[] = [
  { id: "nifty", name: "NIFTY 50", category: "indian", ticker: "NIFTY", price: 23512.45, change: 0.82, volume: "₹18,450 Cr", decimals: 2, symbol: "₹", sparkline: [23300, 23350, 23320, 23410, 23480, 23450, 23512] },
  { id: "banknifty", name: "BANK NIFTY", category: "indian", ticker: "BANKNIFTY", price: 51220.10, change: 1.24, volume: "₹12,890 Cr", decimals: 2, symbol: "₹", sparkline: [50500, 50650, 50800, 50750, 51000, 51150, 51220] },
  { id: "sensex", name: "SENSEX", category: "indian", ticker: "SENSEX", price: 77310.80, change: 0.76, volume: "₹3,420 Cr", decimals: 2, symbol: "₹", sparkline: [76800, 77000, 76950, 77100, 77250, 77180, 77310] },
  { id: "finnifty", name: "FIN NIFTY", category: "indian", ticker: "FINNIFTY", price: 23150.35, change: -0.15, volume: "₹6,150 Cr", decimals: 2, symbol: "₹", sparkline: [23220, 23250, 23200, 23180, 23210, 23130, 23150] },
  { id: "midcap", name: "MIDCAP 50", category: "indian", ticker: "MIDCAP", price: 12430.60, change: 0.94, volume: "₹1,850 Cr", decimals: 2, symbol: "₹", sparkline: [12300, 12340, 12320, 12380, 12400, 12390, 12430] },
  { id: "usdinr", name: "USD/INR", category: "forex", ticker: "USDINR", price: 83.54, change: 0.05, volume: "$8.4B", decimals: 4, symbol: "₹", sparkline: [83.48, 83.50, 83.52, 83.51, 83.53, 83.55, 83.54] },
  { id: "eurinr", name: "EUR/INR", category: "forex", ticker: "EURINR", price: 89.32, change: -0.12, volume: "$5.1B", decimals: 4, symbol: "₹", sparkline: [89.50, 89.44, 89.48, 89.39, 89.40, 89.30, 89.32] },
  { id: "gbpinr", name: "GBP/INR", category: "forex", ticker: "GBPINR", price: 105.74, change: 0.22, volume: "$3.9B", decimals: 4, symbol: "₹", sparkline: [105.40, 105.52, 105.48, 105.60, 105.58, 105.70, 105.74] },
  { id: "btc", name: "Bitcoin", category: "crypto", ticker: "BTC", price: 61245.0, change: 3.42, volume: "$28.4B", decimals: 2, symbol: "$", sparkline: [59200, 59500, 60100, 59800, 60600, 60900, 61245] },
  { id: "eth", name: "Ethereum", category: "crypto", ticker: "ETH", price: 3382.4, change: 2.15, volume: "$14.2B", decimals: 2, symbol: "$", sparkline: [3310, 3325, 3350, 3330, 3360, 3370, 3382.4] },
  { id: "sol", name: "Solana", category: "crypto", ticker: "SOL", price: 138.65, change: 5.72, volume: "$4.1B", decimals: 2, symbol: "$", sparkline: [131.0, 132.5, 135.2, 134.0, 137.4, 136.8, 138.65] },
];

export default function LiveMarketsPreview() {
  const { prices, isConnected } = useMarketStore();
  const [selectedTab, setSelectedTab] = useState<"all" | "indian" | "forex" | "crypto">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const displayMarkets = prices.length > 0 ? prices : FALLBACK_MARKETS;

  const filteredMarkets = displayMarkets.filter((market) => {
    const matchesCategory = selectedTab === "all" || market.category === selectedTab;
    const matchesSearch =
      market.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      market.ticker.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSelectAsset = (ticker: string) => {
    useChartStore.getState().setActiveAsset(ticker);
    document.getElementById("charts")?.scrollIntoView({ behavior: "smooth" });
  };

  const getSparklinePath = (points: number[], width = 100, height = 30) => {
    if (points.length === 0) return "";
    const min = Math.min(...points);
    const max = Math.max(...points);
    const range = max - min === 0 ? 1 : max - min;
    const xStep = width / (points.length - 1);
    
    return points
      .map((val, idx) => {
        const x = idx * xStep;
        const y = height - ((val - min) / range) * (height - 4) - 2;
        return `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");
  };

  return (
    <section id="live-markets" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Market Rates
              </h2>
              <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full ${isConnected ? "bg-emerald-500/10 text-emerald-500" : "bg-zinc-500/10 text-zinc-500"}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? "bg-emerald-500 animate-pulse" : "bg-zinc-400"}`} />
                {isConnected ? "Live WebSocket Feed" : "Demo Offline Data"}
              </span>
            </div>
            <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-b from-zinc-950 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
              Real-Time Asset Classes
            </h3>
          </div>
          
          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search markets (e.g. NIFTY, BTC)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-black/20 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all duration-200"
            />
          </div>
        </div>

        {/* Tabs Filter */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-zinc-200 dark:border-zinc-800/80 pb-4">
          {(["all", "indian", "forex", "crypto"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                selectedTab === tab
                  ? "bg-indigo-650 dark:bg-indigo-500 text-white shadow-md shadow-indigo-650/10"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900"
              }`}
            >
              {tab === "all" ? "All Markets" : tab === "indian" ? "Indian Markets" : tab}
            </button>
          ))}
        </div>

        {/* Markets Table */}
        <div className="glass-panel rounded-2xl overflow-hidden shadow-xl border border-zinc-200/60 dark:border-zinc-800/50">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800/80 text-[10px] uppercase tracking-wider text-zinc-400 font-mono">
                  <th className="py-4 px-6">Asset</th>
                  <th className="py-4 px-6 text-right">Last Price</th>
                  <th className="py-4 px-6 text-right">24h Change</th>
                  <th className="py-4 px-6 text-right">24h Volume</th>
                  <th className="py-4 px-6 text-center">Trend (7d)</th>
                  <th className="py-4 px-6 text-right">Trade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/50 dark:divide-zinc-800/30">
                {filteredMarkets.map((market) => {
                  const isUp = market.change >= 0;
                  
                  // Flash row color on live tick
                  let rowFlashClass = "";
                  if (market.tickStatus === "up") {
                    rowFlashClass = "bg-emerald-500/5 dark:bg-emerald-500/10 transition-all duration-200";
                  } else if (market.tickStatus === "down") {
                    rowFlashClass = "bg-rose-500/5 dark:bg-rose-500/10 transition-all duration-200";
                  }

                  return (
                    <tr
                      key={market.id}
                      onClick={() => handleSelectAsset(market.ticker)}
                      className={`hover:bg-zinc-100/35 dark:hover:bg-zinc-900/15 cursor-pointer transition-all duration-300 ${rowFlashClass}`}
                    >
                      {/* Name and Ticker */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                            {market.name}
                          </span>
                          <span className="text-[9px] font-mono font-bold text-zinc-400 dark:text-zinc-500 px-1.5 py-0.5 bg-zinc-200/50 dark:bg-zinc-800 rounded border border-black/5 dark:border-white/5">
                            {market.ticker}
                          </span>
                        </div>
                      </td>

                      {/* Price */}
                      <td className="py-4 px-6 text-right font-mono text-sm font-semibold">
                        <span
                          className={`transition-all duration-300 rounded px-1.5 py-0.5 ${
                            market.tickStatus === "up"
                              ? "text-emerald-500 bg-emerald-500/15"
                              : market.tickStatus === "down"
                              ? "text-rose-500 bg-rose-500/15"
                              : "text-zinc-800 dark:text-zinc-100"
                          }`}
                        >
                          {market.symbol}
                          {market.price.toLocaleString("en-US", {
                            minimumFractionDigits: market.decimals,
                            maximumFractionDigits: market.decimals,
                          })}
                        </span>
                      </td>

                      {/* 24h Change */}
                      <td className="py-4 px-6 text-right">
                        <span
                          className={`inline-flex items-center gap-0.5 text-xs font-bold font-mono ${
                            isUp ? "text-emerald-500" : "text-rose-500"
                          }`}
                        >
                          {isUp ? (
                            <TrendingUp className="w-3.5 h-3.5" />
                          ) : (
                            <TrendingDown className="w-3.5 h-3.5" />
                          )}
                          {isUp ? "+" : ""}
                          {market.change.toFixed(2)}%
                        </span>
                      </td>

                      {/* 24h Volume */}
                      <td className="py-4 px-6 text-right font-mono text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                        {market.volume}
                      </td>

                      {/* Sparkline trend */}
                      <td className="py-4 px-6 text-center">
                        <div className="inline-block">
                          <svg className="w-24 h-8 overflow-visible" viewBox="0 0 100 30">
                            {/* Glowing shadow path */}
                            <path
                              d={getSparklinePath(market.sparkline)}
                              fill="none"
                              stroke={isUp ? "rgba(16, 185, 129, 0.4)" : "rgba(244, 63, 94, 0.4)"}
                              strokeWidth="3.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <path
                              d={getSparklinePath(market.sparkline)}
                              fill="none"
                              stroke={isUp ? "rgb(16, 185, 129)" : "rgb(244, 63, 94)"}
                              strokeWidth="1.75"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                      </td>

                      {/* CTA button */}
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectAsset(market.ticker);
                          }}
                          className="inline-flex items-center justify-center p-2 rounded-lg border border-zinc-200 hover:border-indigo-500 dark:border-zinc-800 dark:hover:border-indigo-500 text-zinc-500 hover:text-indigo-500 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredMarkets.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-sm text-zinc-500">
                      No markets match your query. Try searching for "NIFTY" or "BTC".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
