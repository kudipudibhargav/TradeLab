"use client";

import { useEffect, useState } from "react";
import { usePortfolioStore } from "@/store/portfolioStore";
import { useMarketStore } from "@/store/marketStore";
import { useAuthStore } from "@/store/authStore";
import { Wallet, TrendingUp, ArrowUpRight, ArrowDownRight, Award, Landmark, XCircle, RefreshCw } from "lucide-react";

export default function PortfolioPreview() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  
  // Zustand Stores
  const { user, isAuthenticated } = useAuthStore();
  const { prices } = useMarketStore();
  const { positions, orders, isLoading, fetchPortfolio, cancelOrder } = usePortfolioStore();

  useEffect(() => {
    if (isAuthenticated) {
      fetchPortfolio();
    }
  }, [isAuthenticated]);

  // Net Cash Balance
  const cashBalance = user?.walletBalance || 100000;

  // Map holdings and calculate real-time ticking metrics!
  let totalHoldingsValue = 0;
  let totalHoldingsCost = 0;
  let totalRealizedPnL = 0;

  const activeHoldings = positions.map((pos) => {
    // Find live price from websocket pricing cache
    const liveAsset = prices.find((p) => p.ticker.toUpperCase() === pos.ticker.toUpperCase());
    const currentPrice = liveAsset ? liveAsset.price : pos.averagePrice;
    const decimals = liveAsset ? liveAsset.decimals : 2;
    const symbol = liveAsset ? liveAsset.symbol : "₹";
    const name = liveAsset ? liveAsset.name : pos.ticker;

    const costValue = pos.quantity * pos.averagePrice;
    const currentValue = pos.quantity * currentPrice;
    const pnl = currentValue - costValue;
    const pnlPercent = costValue > 0 ? (pnl / costValue) * 100 : 0;

    totalHoldingsValue += currentValue;
    totalHoldingsCost += costValue;
    totalRealizedPnL += pos.realizedPnL;

    return {
      ...pos,
      name,
      currentPrice,
      decimals,
      symbol,
      pnl,
      pnlPercent,
      currentValue,
    };
  });

  const netPortfolioValue = cashBalance + totalHoldingsValue;
  const initialWalletValue = 100000; // Wallet started at ₹100,000
  const netEarnings = netPortfolioValue - initialWalletValue;
  const netEarningsPercent = (netEarnings / initialWalletValue) * 100;
  const isNetEarningsProfit = netEarnings >= 0;

  // Active unrealized PnL ticking
  const totalUnrealizedPnL = totalHoldingsValue - totalHoldingsCost;
  const isUnrealizedProfit = totalUnrealizedPnL >= 0;

  // Filter pending orders
  const pendingOrders = orders.filter((o) => o.status === "PENDING");

  // Equity Curve nodes (last node is the live net portfolio value)
  const EQUITY_CURVE = [100000, 101200, 99800, 102500, 106700, 108400, netPortfolioValue];

  // SVG dimensions
  const width = 500;
  const height = 150;
  const padding = 20;

  const minVal = Math.min(...EQUITY_CURVE) * 0.98;
  const maxVal = Math.max(...EQUITY_CURVE) * 1.02;
  const range = maxVal - minVal;
  const xStep = (width - padding * 2) / (EQUITY_CURVE.length - 1);

  const getCoordY = (val: number) => {
    return height - padding - ((val - minVal) / range) * (height - padding * 2);
  };

  const getCoordX = (idx: number) => {
    return padding + idx * xStep;
  };

  // Generate SVG path for line
  const linePath = EQUITY_CURVE.map((val, idx) => {
    return `${idx === 0 ? "M" : "L"} ${getCoordX(idx).toFixed(1)} ${getCoordY(val).toFixed(1)}`;
  }).join(" ");

  // Generate SVG path for filled area under line
  const areaPath = `
    ${linePath} 
    L ${getCoordX(EQUITY_CURVE.length - 1).toFixed(1)} ${height - padding} 
    L ${getCoordX(0).toFixed(1)} ${height - padding} 
    Z
  `;

  return (
    <section id="portfolio" className="py-24 relative overflow-hidden bg-zinc-100/50 dark:bg-black/25">
      {/* Background radial glow */}
      <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-3">
            Portfolio Tracker
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-b from-zinc-950 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
            Your Paper Holdings & Equity Curve
          </h3>
          <p className="mt-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            Monitor open and closed positions, manage virtual cash balances, and trace your performance trajectory.
          </p>
        </div>

        {/* Dashboard Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Stats & Equity Curve */}
          <div className="lg:col-span-5 flex flex-col gap-6 w-full">
            {/* Balance cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="glass-panel p-5 rounded-2xl border border-zinc-200/60 dark:border-zinc-800/50">
                <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500 mb-2">
                  <Landmark className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Net Portfolio Value</span>
                </div>
                <div className="text-xl sm:text-2xl font-extrabold font-mono text-zinc-800 dark:text-white leading-tight">
                  ₹{netPortfolioValue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <span className={`inline-flex items-center gap-0.5 text-xs font-bold mt-1 ${isNetEarningsProfit ? "text-emerald-500" : "text-rose-500"}`}>
                  {isNetEarningsProfit ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                  {isNetEarningsProfit ? "+" : ""}
                  {netEarningsPercent.toFixed(2)}%
                </span>
              </div>

              <div className="glass-panel p-5 rounded-2xl border border-zinc-200/60 dark:border-zinc-800/50">
                <div className="flex items-center gap-2 text-zinc-400 dark:text-zinc-500 mb-2">
                  <Wallet className="w-4 h-4" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Virtual Cash Balance</span>
                </div>
                <div className="text-xl sm:text-2xl font-extrabold font-mono text-zinc-800 dark:text-white leading-tight">
                  ₹{cashBalance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <span className="text-[10px] font-bold text-zinc-400 mt-2 block">
                  Available to invest
                </span>
              </div>
            </div>

            {/* P&L card */}
            <div className="glass-panel p-5 rounded-2xl border border-zinc-200/60 dark:border-zinc-800/50 bg-gradient-to-br from-indigo-500/5 to-transparent relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 blur-xl rounded-full" />
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-1">
                    Unrealized Profit & Loss (PnL)
                  </span>
                  <span className={`text-2xl font-extrabold font-mono ${isUnrealizedProfit ? "text-emerald-500" : "text-rose-500"}`}>
                    {isUnrealizedProfit ? "+" : ""}
                    ₹{totalUnrealizedPnL.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <button
                  onClick={() => fetchPortfolio()}
                  disabled={isLoading}
                  className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer transition-colors"
                  title="Refresh Portfolio"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-zinc-500 ${isLoading ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            {/* Equity Curve SVG */}
            <div className="glass-panel p-5 rounded-2xl border border-zinc-200/60 dark:border-zinc-800/50 flex flex-col gap-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Performance Curve (Net Equity)
              </span>
              <div className="relative">
                <svg className="w-full h-auto overflow-visible" viewBox={`0 0 ${width} ${height}`}>
                  {/* Grid overlay */}
                  <line x1={padding} y1={getCoordY(100000)} x2={width - padding} y2={getCoordY(100000)} stroke="rgba(128,128,128,0.06)" />
                  <line x1={padding} y1={getCoordY(105000)} x2={width - padding} y2={getCoordY(105000)} stroke="rgba(128,128,128,0.06)" />
                  <line x1={padding} y1={getCoordY(110000)} x2={width - padding} y2={getCoordY(110000)} stroke="rgba(128,128,128,0.06)" />

                  {/* Gradient Area under line */}
                  <defs>
                    <linearGradient id="curveGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgb(99, 102, 241)" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="rgb(99, 102, 241)" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  <path d={areaPath} fill="url(#curveGradient)" />
                  <path d={linePath} fill="none" stroke="rgb(99, 102, 241)" strokeWidth="2" strokeLinecap="round" />

                  {/* Circle nodes on curve */}
                  {EQUITY_CURVE.map((val, idx) => {
                    const cx = getCoordX(idx);
                    const cy = getCoordY(val);
                    const isHovered = hoveredIndex === idx;

                    return (
                      <g key={idx}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isHovered ? 6 : 4}
                          fill={isHovered ? "rgb(99, 102, 241)" : "rgb(3, 7, 18)"}
                          stroke="rgb(99, 102, 241)"
                          strokeWidth="2"
                          className="cursor-pointer transition-all duration-150"
                          onMouseEnter={() => setHoveredIndex(idx)}
                          onMouseLeave={() => setHoveredIndex(null)}
                        />
                      </g>
                    );
                  })}
                </svg>
                {/* Tooltip feedback on SVG hover */}
                <div className="h-4 flex items-center justify-center mt-2">
                  {hoveredIndex !== null ? (
                    <span className="text-[10px] font-mono font-bold text-indigo-500">
                      Step {hoveredIndex + 1}: ₹{EQUITY_CURVE[hoveredIndex].toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                    </span>
                  ) : (
                    <span className="text-[9px] text-zinc-400">Hover nodes on curve to view historical balance points</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Holdings & Active Orders Tables */}
          <div className="lg:col-span-7 flex flex-col gap-6 w-full">
            
            {/* Holdings Table */}
            <div className="glass-panel rounded-2xl border border-zinc-200/60 dark:border-zinc-800/50 overflow-hidden shadow-xl">
              <div className="p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
                <span className="text-sm font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
                  <Award className="w-4.5 h-4.5 text-indigo-500" />
                  Active Holdings
                </span>
                <span className="text-[10px] font-bold font-mono text-zinc-400 bg-zinc-200/50 dark:bg-zinc-800 px-2 py-0.5 rounded border border-black/5 dark:border-white/5">
                  {activeHoldings.length} Positions open
                </span>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800/80 text-[9px] uppercase tracking-wider text-zinc-400 font-mono">
                      <th className="py-3.5 px-5">Asset</th>
                      <th className="py-3.5 px-5 text-right">Avg Buy</th>
                      <th className="py-3.5 px-5 text-right">Last Price</th>
                      <th className="py-3.5 px-5 text-right">Quantity</th>
                      <th className="py-3.5 px-5 text-right">Returns</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/50 dark:divide-zinc-800/30">
                    {activeHoldings.map((holding) => {
                      const isProfit = holding.pnl >= 0;

                      return (
                        <tr
                          key={holding.id}
                          className="hover:bg-zinc-100/30 dark:hover:bg-zinc-900/10 transition-colors"
                        >
                          {/* Asset Info */}
                          <td className="py-4 px-5">
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                                {holding.name}
                              </span>
                              <span className="text-[9px] text-zinc-400 font-mono">
                                {holding.ticker}
                              </span>
                            </div>
                          </td>

                          {/* Avg Buy */}
                          <td className="py-4 px-5 text-right font-mono text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                            {holding.symbol}
                            {holding.averagePrice.toLocaleString("en-US", { minimumFractionDigits: holding.decimals })}
                          </td>

                          {/* Current Price */}
                          <td className="py-4 px-5 text-right font-mono text-xs font-semibold text-zinc-800 dark:text-zinc-100">
                            {holding.symbol}
                            {holding.currentPrice.toLocaleString("en-US", { minimumFractionDigits: holding.decimals })}
                          </td>

                          {/* Quantity */}
                          <td className="py-4 px-5 text-right font-mono text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                            {holding.quantity}
                          </td>

                          {/* Returns */}
                          <td className="py-4 px-5 text-right">
                            <div className="flex flex-col items-end">
                              <span className={`text-xs font-bold font-mono ${isProfit ? "text-emerald-500" : "text-rose-500"}`}>
                                {isProfit ? "+" : ""}
                                {holding.symbol}
                                {holding.pnl.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                              <span className={`text-[9px] font-mono font-bold ${isProfit ? "text-emerald-500" : "text-rose-500"}`}>
                                {isProfit ? "+" : ""}
                                {holding.pnlPercent.toFixed(2)}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {activeHoldings.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-10 text-xs text-zinc-400 dark:text-zinc-500">
                          {isAuthenticated ? "No open holdings. Place orders in the terminal above!" : "Sign In to start paper trading virtual holdings."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pending Limit / Stop Orders */}
            <div className="glass-panel rounded-2xl border border-zinc-200/60 dark:border-zinc-800/50 overflow-hidden shadow-xl">
              <div className="p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
                <span className="text-sm font-bold text-zinc-800 dark:text-zinc-100 flex items-center gap-2">
                  <RefreshCw className="w-4.5 h-4.5 text-indigo-500" />
                  Pending Limit & Stop Orders
                </span>
                <span className="text-[10px] font-bold font-mono text-zinc-400 bg-zinc-200/50 dark:bg-zinc-800 px-2 py-0.5 rounded border border-black/5 dark:border-white/5">
                  {pendingOrders.length} Pending
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800/80 text-[9px] uppercase tracking-wider text-zinc-400 font-mono">
                      <th className="py-3.5 px-5">Order</th>
                      <th className="py-3.5 px-5">Type</th>
                      <th className="py-3.5 px-5 text-right">Target Price</th>
                      <th className="py-3.5 px-5 text-right">Qty</th>
                      <th className="py-3.5 px-5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/50 dark:divide-zinc-800/30">
                    {pendingOrders.map((order) => {
                      const isBuy = order.side === "BUY";
                      return (
                        <tr
                          key={order.id}
                          className="hover:bg-zinc-100/30 dark:hover:bg-zinc-900/10 transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <div className="flex flex-col">
                              <span className={`text-xs font-bold ${isBuy ? "text-emerald-500" : "text-rose-500"}`}>
                                {order.side} {order.ticker}
                              </span>
                              <span className="text-[8px] text-zinc-400 font-mono">
                                ID: #{order.id}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-5 text-xs text-zinc-600 dark:text-zinc-350 font-semibold">
                            {order.type}
                          </td>
                          <td className="py-3.5 px-5 text-right font-mono text-xs font-semibold text-zinc-800 dark:text-zinc-100">
                            {order.price.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-3.5 px-5 text-right font-mono text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                            {order.quantity}
                          </td>
                          <td className="py-3.5 px-5 text-center">
                            <button
                              onClick={() => cancelOrder(order.id)}
                              className="text-xs font-semibold text-rose-500 hover:text-rose-450 hover:bg-rose-500/10 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 mx-auto"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Cancel
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {pendingOrders.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-xs text-zinc-400 dark:text-zinc-500">
                          No pending limit/stop orders.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
