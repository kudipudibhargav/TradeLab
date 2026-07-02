"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  BarChart2,
  RotateCcw,
  Sliders,
  History,
  BookOpen,
  BellRing,
  Wallet,
} from "lucide-react";

interface FeatureItem {
  icon: any;
  title: string;
  description: string;
  badge?: string;
}

const FEATURES: FeatureItem[] = [
  {
    icon: Wallet,
    title: "Virtual Wallet (₹100k)",
    description: "Every user receives ₹100,000 in virtual cash upon registration to practice trading in real-market conditions.",
    badge: "Welcome gift",
  },
  {
    icon: BarChart2,
    title: "Advanced Charts & Tools",
    description: "Leverage Candlestick, Renko, and Heikin Ashi charts with indicators like RSI, MACD, EMA, and drawing trendlines.",
    badge: "Interactive",
  },
  {
    icon: RotateCcw,
    title: "Candle Replay Mode",
    description: "Pause, play, and step forward through historical data to practice trading in speed-controlled environments.",
    badge: "Practice",
  },
  {
    icon: Sliders,
    title: "Strategy Backtesting",
    description: "Run quantitative rules against years of historical pricing data to see your strategy's win rates and metrics.",
    badge: "Backtest",
  },
  {
    icon: TrendingUp,
    title: "Trading Analytics",
    description: "Track performance metrics like Win Rate, Sharpe Ratio, Profit Factor, Expectancy, and Drawdown curves.",
    badge: "Enterprise",
  },
  {
    icon: BookOpen,
    title: "Smart Trade Journal",
    description: "Document trade entries, exits, screenshots, and market emotions to review trade diaries and improve performance.",
    badge: "Journal",
  },
  {
    icon: BellRing,
    title: "Instant Price Alerts",
    description: "Set triggers on prices, indicator crossings (RSI, EMA), or sudden volume surges and receive push notifications.",
    badge: "Real-time",
  },
];

export default function Features() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut" as const,
      },
    },
  };

  return (
    <section id="features" className="py-24 relative overflow-hidden bg-zinc-100/50 dark:bg-black/25">
      {/* Background glow */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-72 h-72 rounded-full bg-indigo-500/5 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-3">
            Core Ecosystem
          </h2>
          <p className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-b from-zinc-950 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
            Designed for Professional Traders
          </p>
          <p className="mt-4 text-base sm:text-lg text-zinc-600 dark:text-zinc-400">
            TradeLab brings institutional-grade paper trading tools to retail screens.
            Master your process with our full-stack feature set.
          </p>
        </div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {FEATURES.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                className="glass-panel glass-panel-hover p-6 sm:p-8 rounded-2xl flex flex-col justify-between group h-full cursor-pointer relative overflow-hidden"
              >
                {/* Glow accent */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-600/5 dark:bg-indigo-500/5 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <Icon className="w-6 h-6" />
                    </div>
                    {feature.badge && (
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-zinc-200/50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-2 py-0.5 rounded-full border border-black/5 dark:border-white/5">
                        {feature.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-3 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors duration-200">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
