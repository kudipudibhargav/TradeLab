"use client";

import { useState, useEffect } from "react";
import { useReplayStore } from "@/store/replayStore";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  PlayCircle,
  Sliders,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Eye,
  Activity,
  Award,
} from "lucide-react";

export default function ReplayBacktestPreview() {
  const {
    isReplayActive,
    replayTicker,
    replayCandles,
    replayIndex,
    playbackSpeed,
    isPlaying,
    backtestReport,
    isLoading,
    startReplay,
    stopReplay,
    play,
    pause,
    stepForward,
    stepBackward,
    setPlaybackSpeed,
    runBacktest,
    clearBacktest,
  } = useReplayStore();

  // Local Selectors
  const [selectedAsset, setSelectedAsset] = useState("BTC");
  const [selectedTimeframe, setSelectedTimeframe] = useState("5m");
  const [selectedStrategy, setSelectedStrategy] = useState("EMA_CROSSOVER");

  // Replay playback timer effect
  useEffect(() => {
    if (!isPlaying || !isReplayActive) return;

    const interval = setInterval(() => {
      stepForward();
    }, 1000 / playbackSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, isReplayActive, playbackSpeed, stepForward]);

  const handleStartReplay = async () => {
    await startReplay(selectedAsset, selectedTimeframe);
  };

  const handleRunBacktest = async () => {
    await runBacktest(selectedAsset, selectedTimeframe, selectedStrategy);
  };

  const progressPercent = replayCandles.length > 0 
    ? (replayIndex / replayCandles.length) * 100 
    : 0;

  return (
    <section id="replay-backtest" className="py-24 relative overflow-hidden bg-zinc-100/50 dark:bg-black/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-3">
            Simulation Suite
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-b from-zinc-950 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
            Replay History & Backtest Strategies
          </h3>
          <p className="mt-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            Speed-test your skills using historical charts or execute algorithmic rules to evaluate performance against historical cycles.
          </p>
        </div>

        {/* Component Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Left Block: Replay Mode (lg:col-span-5) */}
          <div className="lg:col-span-5 glass-panel p-6 sm:p-8 rounded-3xl border border-zinc-200/60 dark:border-zinc-800/50 flex flex-col justify-between h-full relative">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <PlayCircle className="w-5 h-5 text-indigo-500" />
                <span className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
                  Candlestick Replay Terminal
                </span>
              </div>

              {!isReplayActive ? (
                // 1. Initial State: Setup panel
                <div className="flex flex-col gap-5 py-6">
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    Choose an asset and timeframe to load historical candles. You can play, pause, or step through wicks one-by-one to backtest strategies manually.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1">
                        Asset
                      </label>
                      <select
                        value={selectedAsset}
                        onChange={(e) => setSelectedAsset(e.target.value)}
                        className="w-full bg-zinc-100 dark:bg-black/35 border border-zinc-200 dark:border-zinc-850 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                      >
                        <option value="BTC">Bitcoin (BTC)</option>
                        <option value="SOL">Solana (SOL)</option>
                        <option value="NIFTY">NIFTY 50</option>
                        <option value="BANKNIFTY">BANK NIFTY</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1">
                        Timeframe
                      </label>
                      <select
                        value={selectedTimeframe}
                        onChange={(e) => setSelectedTimeframe(e.target.value)}
                        className="w-full bg-zinc-100 dark:bg-black/35 border border-zinc-200 dark:border-zinc-850 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                      >
                        <option value="1m">1 Minute</option>
                        <option value="5m">5 Minutes</option>
                        <option value="15m">15 Minutes</option>
                        <option value="1h">1 Hour</option>
                      </select>
                    </div>
                  </div>
                  <button
                    onClick={handleStartReplay}
                    disabled={isLoading}
                    className="w-full py-3 rounded-2xl bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold shadow-md shadow-indigo-600/10 transition-all duration-350 cursor-pointer"
                  >
                    {isLoading ? "Loading Candles..." : "Activate Replay Mode"}
                  </button>
                </div>
              ) : (
                // 2. Active Replay State
                <div className="flex flex-col gap-6 py-4 select-none">
                  <div className="bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/15 p-4 rounded-2xl">
                    <span className="text-xs font-bold text-indigo-650 dark:text-indigo-400 block mb-1">
                      Replay Mode Active
                    </span>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-normal">
                      The live candle stream for <span className="font-semibold text-zinc-800 dark:text-zinc-100">{replayTicker}</span> is being fed into the primary Charting Terminal above.
                    </p>
                  </div>

                  {/* Progress tracker */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center text-[10px] font-mono font-bold text-zinc-400">
                      <span>Progress</span>
                      <span>{replayIndex} / {replayCandles.length} wicks</span>
                    </div>
                    <div className="h-1.5 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Replay Control buttons */}
            {isReplayActive && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 dark:border-zinc-800/80 pt-4">
                <div className="flex items-center gap-2.5">
                  {/* Step Back */}
                  <button
                    onClick={stepBackward}
                    className="w-9 h-9 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 dark:text-zinc-400 flex items-center justify-center cursor-pointer transition-colors"
                    title="Step Backward"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>

                  {/* Play/Pause */}
                  <button
                    onClick={isPlaying ? pause : play}
                    className="w-9.5 h-9.5 rounded-xl bg-indigo-600 dark:bg-indigo-500 hover:bg-indigo-500 text-white flex items-center justify-center shadow-md cursor-pointer transition-colors"
                  >
                    {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                  </button>

                  {/* Step Forward */}
                  <button
                    onClick={stepForward}
                    className="w-9 h-9 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 dark:text-zinc-400 flex items-center justify-center cursor-pointer transition-colors"
                    title="Step Forward"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  {/* Speeds */}
                  <div className="flex bg-zinc-100 dark:bg-black/40 p-0.5 rounded-xl border border-zinc-250/20">
                    {([1, 2, 5, 10] as const).map((spd) => (
                      <button
                        key={spd}
                        onClick={() => setPlaybackSpeed(spd)}
                        className={`px-2 py-1 rounded-lg text-[9px] font-bold transition-all cursor-pointer ${
                          playbackSpeed === spd
                            ? "bg-indigo-650 dark:bg-indigo-500 text-white shadow-sm"
                            : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>

                  {/* Stop Replay */}
                  <button
                    onClick={stopReplay}
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                    title="Exit Replay"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Block: Backtesting Engine (lg:col-span-7) */}
          <div className="lg:col-span-7 glass-panel p-6 sm:p-8 rounded-3xl border border-zinc-200/60 dark:border-zinc-800/50 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <Sliders className="w-5 h-5 text-indigo-500" />
                <span className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
                  Backtesting Strategy Panel
                </span>
              </div>

              {/* Configurations Form */}
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1">
                      Strategy
                    </label>
                    <select
                      value={selectedStrategy}
                      onChange={(e) => setSelectedStrategy(e.target.value)}
                      className="w-full bg-zinc-100 dark:bg-black/35 border border-zinc-200 dark:border-zinc-850 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                    >
                      <option value="EMA_CROSSOVER">EMA Crossover</option>
                      <option value="RSI_MEAN_REVERSION">RSI Reversion</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1">
                      Asset
                    </label>
                    <select
                      value={selectedAsset}
                      onChange={(e) => setSelectedAsset(e.target.value)}
                      className="w-full bg-zinc-100 dark:bg-black/35 border border-zinc-200 dark:border-zinc-850 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                    >
                      <option value="BTC">BTC/USD</option>
                      <option value="SOL">SOL/USD</option>
                      <option value="NIFTY">NIFTY 50</option>
                      <option value="BANKNIFTY">BANK NIFTY</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1">
                      Timeframe
                    </label>
                    <select
                      value={selectedTimeframe}
                      onChange={(e) => setSelectedTimeframe(e.target.value)}
                      className="w-full bg-zinc-100 dark:bg-black/35 border border-zinc-200 dark:border-zinc-850 px-3 py-2 rounded-xl text-xs font-semibold focus:outline-none"
                    >
                      <option value="1m">1m</option>
                      <option value="5m">5m</option>
                      <option value="15m">15m</option>
                      <option value="1h">1h</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Backtest Results Screen */}
            <div className="mt-8 border-t border-zinc-200 dark:border-zinc-800/80 pt-5 flex-1 flex flex-col justify-end">
              {!backtestReport ? (
                <button
                  onClick={handleRunBacktest}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-1.5 py-3.5 rounded-2xl bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold shadow-md shadow-indigo-600/10 active:scale-98 transition-all duration-300 cursor-pointer"
                >
                  {isLoading ? "Executing Simulation Strategy..." : "Execute Algorithmic Backtest"}
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex flex-col gap-5 animate-[fadeIn_0.4s_ease-out] w-full">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-500">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Backtest simulation compiled successfully!
                    </span>
                    <button
                      onClick={clearBacktest}
                      className="text-zinc-400 hover:text-zinc-650 cursor-pointer text-[10px] uppercase font-bold"
                    >
                      Clear
                    </button>
                  </div>

                  {/* Summary row */}
                  <div className="grid grid-cols-5 gap-2.5 text-center select-none">
                    <div className="bg-zinc-100 dark:bg-black/35 border border-zinc-200/50 dark:border-zinc-800/40 p-2.5 rounded-2xl">
                      <span className="text-[8px] text-zinc-400 font-bold block uppercase mb-1">Trades</span>
                      <span className="text-xs font-bold font-mono text-zinc-700 dark:text-white">
                        {backtestReport.totalTrades}
                      </span>
                    </div>
                    <div className="bg-zinc-100 dark:bg-black/35 border border-zinc-200/50 dark:border-zinc-800/40 p-2.5 rounded-2xl">
                      <span className="text-[8px] text-zinc-400 font-bold block uppercase mb-1">Win Rate</span>
                      <span className="text-xs font-bold font-mono text-emerald-500">
                        {backtestReport.winRate.toFixed(1)}%
                      </span>
                    </div>
                    <div className="bg-zinc-100 dark:bg-black/35 border border-zinc-200/50 dark:border-zinc-800/40 p-2.5 rounded-2xl">
                      <span className="text-[8px] text-zinc-400 font-bold block uppercase mb-1">Profit Fac</span>
                      <span className="text-xs font-bold font-mono text-indigo-500">
                        {backtestReport.profitFactor.toFixed(2)}
                      </span>
                    </div>
                    <div className="bg-zinc-100 dark:bg-black/35 border border-zinc-200/50 dark:border-zinc-800/40 p-2.5 rounded-2xl">
                      <span className="text-[8px] text-zinc-400 font-bold block uppercase mb-1">Max DD</span>
                      <span className="text-xs font-bold font-mono text-rose-500">
                        -{backtestReport.maxDrawdown.toFixed(2)}%
                      </span>
                    </div>
                    <div className="bg-zinc-100 dark:bg-black/35 border border-zinc-200/50 dark:border-zinc-800/40 p-2.5 rounded-2xl">
                      <span className="text-[8px] text-zinc-400 font-bold block uppercase mb-1">Return</span>
                      <span className={`text-xs font-bold font-mono ${backtestReport.totalReturn >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                        {backtestReport.totalReturn >= 0 ? "+" : ""}
                        {backtestReport.totalReturn.toFixed(2)}%
                      </span>
                    </div>
                  </div>

                  {/* Trades execution log table */}
                  <div className="border border-zinc-200/60 dark:border-zinc-800/50 rounded-2xl overflow-hidden max-h-[140px] overflow-y-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-200 dark:border-zinc-800/80 text-[8px] uppercase tracking-wider text-zinc-400 font-mono bg-zinc-100/50 dark:bg-black/30 sticky top-0">
                          <th className="py-2 px-4">Time</th>
                          <th className="py-2 px-4">Action</th>
                          <th className="py-2 px-4 text-right">Price</th>
                          <th className="py-2 px-4 text-right">PnL</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-250/20 dark:divide-zinc-800/30 text-[10px]">
                        {backtestReport.trades.map((trade) => {
                          const isBuy = trade.action === "BUY";
                          const isProfit = trade.pnl >= 0;
                          return (
                            <tr key={trade.id} className="hover:bg-zinc-100/30 dark:hover:bg-zinc-900/10">
                              <td className="py-2 px-4 font-mono text-zinc-400 text-[8px]">
                                {new Date(trade.timestamp).toLocaleTimeString()}
                              </td>
                              <td className={`py-2 px-4 font-bold ${isBuy ? "text-emerald-500" : "text-rose-500"}`}>
                                {trade.action}
                              </td>
                              <td className="py-2 px-4 text-right font-mono">
                                {trade.price.toLocaleString("en-US", { minimumFractionDigits: 1 })}
                              </td>
                              <td className="py-2 px-4 text-right font-mono">
                                {isBuy ? (
                                  <span className="text-zinc-400">-</span>
                                ) : (
                                  <span className={isProfit ? "text-emerald-500 font-semibold" : "text-rose-500 font-semibold"}>
                                    {isProfit ? "+" : ""}
                                    ₹{trade.pnl.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
