"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAnalyticsStore, AnalyticsResponse } from "@/store/analyticsStore";
import { useAuthStore } from "@/store/authStore";
import { usePortfolioStore } from "@/store/portfolioStore";
import {
  TrendingUp,
  Percent,
  Activity,
  ArrowDownCircle,
  BarChart2,
  PieChart,
  RefreshCw,
  TrendingDown,
} from "lucide-react";

interface AnalyticsCard {
  title: string;
  value: string;
  icon: any;
  description: string;
  glowColor: "indigo" | "emerald" | "rose" | "amber";
  visualType: "gauge" | "progress" | "ratio" | "trend";
  visualValue: number;
  subtext?: string;
}

const FALLBACK_METRICS: AnalyticsResponse = {
  sharpeRatio: 1.84,
  sortinoRatio: 2.12,
  maxDrawdown: 5.14,
  profitFactor: 2.42,
  winRate: 68.2,
  totalTrades: 198,
  averageWin: 6500.00,
  averageLoss: 3800.00,
  categoryMix: [
    { category: "crypto", percentage: 55.0, tradeCount: 109 },
    { category: "indian", percentage: 25.0, tradeCount: 50 },
    { category: "forex", percentage: 20.0, tradeCount: 39 },
  ],
  equityTimeline: [100000, 101200, 99800, 102500, 106700, 108400, 114560.40],
};

export default function AnalyticsPreview() {
  const { isAuthenticated } = useAuthStore();
  const { positions } = usePortfolioStore();
  const { metrics, isLoading, fetchAnalytics } = useAnalyticsStore();

  useEffect(() => {
    if (isAuthenticated) {
      fetchAnalytics();
    }
  }, [isAuthenticated, positions.length]); // Refetch when positions length shifts (trade completes)

  const activeMetrics = metrics || FALLBACK_METRICS;

  const winCount = Math.round((activeMetrics.winRate / 100) * activeMetrics.totalTrades);
  const lossCount = activeMetrics.totalTrades - winCount;
  const ratioWinLoss = activeMetrics.averageLoss > 0 
    ? activeMetrics.averageWin / activeMetrics.averageLoss 
    : activeMetrics.averageWin;

  const CARDS: AnalyticsCard[] = [
    {
      title: "Win Rate",
      value: `${activeMetrics.winRate.toFixed(1)}%`,
      icon: Percent,
      description: "The percentage of executed trades that resulted in a net profit.",
      glowColor: "emerald",
      visualType: "gauge",
      visualValue: activeMetrics.winRate,
      subtext: `${winCount} Wins / ${activeMetrics.totalTrades} Trades`,
    },
    {
      title: "Profit Factor",
      value: activeMetrics.profitFactor.toFixed(2),
      icon: Activity,
      description: "Gross profits divided by gross losses. Above 2.0 indicates institutional-grade strategy.",
      glowColor: "indigo",
      visualType: "progress",
      // Normalized progress indicator capped at 3.0 (above 3 is superb)
      visualValue: Math.min((activeMetrics.profitFactor / 3.0) * 100, 100),
      subtext: `Wins: ₹${(winCount * activeMetrics.averageWin).toLocaleString("en-IN", { maximumFractionDigits: 0 })} / Losses: ₹${(lossCount * activeMetrics.averageLoss).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`,
    },
    {
      title: "Sharpe Ratio",
      value: activeMetrics.sharpeRatio.toFixed(2),
      icon: TrendingUp,
      description: "Measures risk-adjusted performance. A ratio above 1.5 indicates outstanding returns per unit of volatility.",
      glowColor: "indigo",
      visualType: "trend",
      visualValue: Math.min((activeMetrics.sharpeRatio / 2.5) * 100, 100),
      subtext: "Assumes risk-free return of 0%",
    },
    {
      title: "Max Drawdown",
      value: `${activeMetrics.maxDrawdown.toFixed(2)}%`,
      icon: ArrowDownCircle,
      description: "The maximum peak-to-trough decline in your portfolio equity curve. Lower values indicate lower risk.",
      glowColor: "rose",
      visualType: "progress",
      // Lower drawdown is better, so fill is 100 - score
      visualValue: Math.max(100 - activeMetrics.maxDrawdown * 4, 10),
      subtext: "Timeline peak to trough drop",
    },
    {
      title: "Sortino Ratio",
      value: activeMetrics.sortinoRatio.toFixed(2),
      icon: TrendingUp,
      description: "Alternative to Sharpe ratio that only penalizes downside volatility. Standard metrics for quant trading.",
      glowColor: "emerald",
      visualType: "trend",
      visualValue: Math.min((activeMetrics.sortinoRatio / 3.0) * 100, 100),
      subtext: "Penalizes only negative variance wicks",
    },
    {
      title: "Average Win / Loss",
      value: `${ratioWinLoss.toFixed(2)} Ratio`,
      icon: BarChart2,
      description: "Average winning trade value divided by average losing trade value. Ideal ratio is above 1.5.",
      glowColor: "amber",
      visualType: "ratio",
      visualValue: (activeMetrics.averageWin / (activeMetrics.averageWin + activeMetrics.averageLoss)) * 100,
      subtext: `Avg Win: ₹${activeMetrics.averageWin.toLocaleString("en-IN", { maximumFractionDigits: 0 })} / Loss: ₹${activeMetrics.averageLoss.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`,
    },
  ];

  // SVG Donut Slices Math
  const r = 38;
  const circ = 2 * Math.PI * r;
  let cumulativePercent = 0;

  const categoryColors: Record<string, string> = {
    crypto: "rgb(168, 85, 247)", // Purple
    indian: "rgb(99, 102, 241)",  // Indigo
    forex: "rgb(245, 158, 11)",   // Amber
  };

  const donutSlices = activeMetrics.categoryMix.map((slice) => {
    const strokeDasharray = `${circ}`;
    const strokeDashoffset = circ - (slice.percentage / 100) * circ;
    const rotation = (cumulativePercent / 100) * 360;
    cumulativePercent += slice.percentage;

    return {
      ...slice,
      strokeDasharray,
      strokeDashoffset,
      rotation,
      color: categoryColors[slice.category.toLowerCase()] || "rgb(120, 113, 108)",
    };
  });

  // Drawdown Timeline calculation:
  // For each equity node in the timeline, drawdown = (peak - current) / peak * 100
  let peak = 0;
  const ddTimeline = activeMetrics.equityTimeline.map((val) => {
    if (val > peak) peak = val;
    return -((peak - val) / peak) * 100; // negative drawdown value (0% to -10%)
  });

  // Drawdown curve path generator
  const getDdPath = (points: number[], w = 360, h = 100) => {
    if (points.length === 0) return "";
    const minDd = Math.min(...points);
    const range = minDd === 0 ? 1 : Math.abs(minDd); // Max drawdown percentage drop
    const xStep = w / (points.length - 1);

    const path = points.map((val, idx) => {
      const x = idx * xStep;
      // Map 0% to top, max drawdown % to bottom
      const y = 5 + (Math.abs(val) / range) * (h - 15);
      return `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");

    const area = `${path} L ${w} ${h} L 0 ${h} Z`;
    return { path, area };
  };

  const ddPaths = getDdPath(ddTimeline);

  return (
    <section id="analytics" className="py-24 relative overflow-hidden bg-white dark:bg-zinc-950/20">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="flex items-center justify-center gap-2 mb-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Strategy Analytics
            </h2>
            <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full ${metrics ? "bg-indigo-500/10 text-indigo-500" : "bg-zinc-500/10 text-zinc-500"}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${metrics ? "bg-indigo-500" : "bg-zinc-400"}`} />
              {metrics ? "Live Portfolio Calculations" : "Demo Historical Data"}
            </span>
          </div>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-b from-zinc-950 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
            Institutional Risk Metrics
          </h3>
          <p className="mt-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            Evaluating trading performance is more than just measuring profits. TradeLab automatically compiles professional statistical diagnostics for your paper trades.
          </p>
        </div>

        {/* Diagnostics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {CARDS.map((card) => {
            const Icon = card.icon;

            // Resolve color glow classes
            let glowBorder = "hover:border-indigo-500/30";
            let textGlow = "text-indigo-500";
            let visualFill = "bg-indigo-650 dark:bg-indigo-500";
            
            if (card.glowColor === "emerald") {
              glowBorder = "hover:border-emerald-500/30";
              textGlow = "text-emerald-500";
              visualFill = "bg-emerald-500";
            } else if (card.glowColor === "rose") {
              glowBorder = "hover:border-rose-500/30";
              textGlow = "text-rose-500";
              visualFill = "bg-rose-500";
            } else if (card.glowColor === "amber") {
              glowBorder = "hover:border-amber-500/30";
              textGlow = "text-amber-500";
              visualFill = "bg-amber-500";
            }

            return (
              <div
                key={card.title}
                className={`glass-panel p-6 sm:p-8 rounded-3xl border border-zinc-200/60 dark:border-zinc-800/50 hover:scale-[1.01] transition-all duration-300 group cursor-pointer relative overflow-hidden flex flex-col justify-between h-full ${glowBorder}`}
              >
                {/* Glow effects */}
                <div className={`absolute top-0 right-0 w-20 h-20 opacity-0 group-hover:opacity-100 blur-2xl rounded-full transition-opacity duration-500 ${card.glowColor === "emerald" ? "bg-emerald-500/5" : "bg-indigo-500/5"}`} />

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                      {card.title}
                    </span>
                    <div className={`p-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 group-hover:scale-105 transition-transform ${textGlow}`}>
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                  </div>

                  <div className="text-3xl font-extrabold font-mono text-zinc-850 dark:text-white mb-2 leading-none">
                    {card.value}
                  </div>

                  {card.subtext && (
                    <span className="text-[10px] font-mono font-medium text-zinc-400 dark:text-zinc-500 block mb-4">
                      {card.subtext}
                    </span>
                  )}

                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-6">
                    {card.description}
                  </p>
                </div>

                {/* Progress bar visual indicators */}
                <div className="w-full mt-auto">
                  {card.visualType === "gauge" && (
                    <div className="relative pt-1">
                      <div className="flex mb-2 items-center justify-between text-xs">
                        <span className="text-[10px] font-bold font-mono text-zinc-400">0%</span>
                        <span className="text-[10px] font-bold font-mono text-zinc-400">100%</span>
                      </div>
                      <div className="overflow-hidden h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800/80">
                        <div
                          style={{ width: `${card.visualValue}%` }}
                          className={`h-full rounded-full ${visualFill}`}
                        />
                      </div>
                    </div>
                  )}

                  {card.visualType === "progress" && (
                    <div className="overflow-hidden h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800/80">
                      <div
                        style={{ width: `${card.visualValue}%` }}
                        className={`h-full rounded-full ${visualFill}`}
                      />
                    </div>
                  )}

                  {card.visualType === "ratio" && (
                    <div className="flex items-center gap-1.5 w-full">
                      <div className="h-2 rounded bg-emerald-500" style={{ width: `${card.visualValue}%` }} />
                      <div className="h-2 rounded bg-rose-500" style={{ width: `${100 - card.visualValue}%` }} />
                    </div>
                  )}

                  {card.visualType === "trend" && (
                    <div className="overflow-hidden h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800/80">
                      <div
                        style={{ width: `${card.visualValue}%` }}
                        className={`h-full rounded-full ${visualFill}`}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Visualizations Footer Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch select-none">
          
          {/* Donut Category Mix */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-zinc-200/60 dark:border-zinc-800/50 flex flex-col sm:flex-row items-center justify-between gap-8">
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Asset Allocation Split
              </span>
              <h4 className="text-xl font-extrabold text-zinc-800 dark:text-white flex items-center gap-2">
                <PieChart className="w-5 h-5 text-indigo-500" />
                Exposure Mix
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs mt-2 leading-relaxed">
                Represents the distribution of your strategy's trades across Indices, Forex, and Crypto sectors.
              </p>
            </div>

            {/* Donut rendering */}
            <div className="flex items-center gap-8">
              <div className="relative w-28 h-28 flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background tracks */}
                  <circle cx="50" cy="50" r={r} fill="transparent" stroke="rgba(128,128,128,0.06)" strokeWidth="10" />
                  
                  {donutSlices.map((slice) => (
                    <circle
                      key={slice.category}
                      cx="50"
                      cy="50"
                      r={r}
                      fill="transparent"
                      stroke={slice.color}
                      strokeWidth="10"
                      strokeDasharray={slice.strokeDasharray}
                      strokeDashoffset={slice.strokeDashoffset}
                      transform={`rotate(${slice.rotation} 50 50)`}
                    />
                  ))}
                </svg>
                {/* Total label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold font-mono leading-none">{activeMetrics.totalTrades}</span>
                  <span className="text-[8px] text-zinc-400 font-bold uppercase mt-1">Trades</span>
                </div>
              </div>

              {/* Legends */}
              <div className="flex flex-col gap-2.5">
                {donutSlices.map((slice) => (
                  <div key={slice.category} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 capitalize">
                      {slice.category}: <span className="font-mono font-bold">{slice.percentage.toFixed(0)}%</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Max Drawdown Profile */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-zinc-200/60 dark:border-zinc-800/50 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Drawdown History
                </span>
                <h4 className="text-xl font-extrabold text-zinc-800 dark:text-white flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-rose-500" />
                  Peak-to-Trough Volatility
                </h4>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-rose-500/10 text-rose-500 text-xs font-bold font-mono">
                Max: -{activeMetrics.maxDrawdown.toFixed(2)}%
              </span>
            </div>

            {/* Area chart */}
            <div className="relative w-full h-[90px]">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 360 100" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="ddGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(244, 63, 94, 0.05)" />
                    <stop offset="100%" stopColor="rgba(244, 63, 94, 0.25)" />
                  </linearGradient>
                </defs>
                {/* Horizontal reference (0% peak) */}
                <line x1="0" y1="5" x2="360" y2="5" stroke="rgba(244, 63, 94, 0.15)" strokeWidth="1.25" strokeDasharray="3,3" />
                
                {/* Paths */}
                {ddPaths && (
                  <>
                    <path d={ddPaths.area} fill="url(#ddGrad)" />
                    <path d={ddPaths.path} fill="none" stroke="rgb(244, 63, 94)" strokeWidth="2" />
                  </>
                )}
              </svg>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
