"use client";

import { motion } from "framer-motion";
import { ArrowRight, Play, ShieldCheck, Wallet, Zap } from "lucide-react";

export default function Hero() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 25 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1] as const, // easeOutExpo
      },
    },
  };

  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28 flex flex-col items-center justify-center">
      {/* Glow overlays */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-[120px] pointer-events-none z-0" />
      <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] rounded-full bg-emerald-500/5 blur-[100px] pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center"
        >
          {/* Virtual Money Tag */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-indigo-600 dark:text-indigo-400 text-xs font-semibold tracking-wide uppercase mb-6 backdrop-blur-sm"
          >
            <Wallet className="w-3.5 h-3.5" />
            Each new user receives ₹100,000 virtual money
          </motion.div>

          {/* Heading Title */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl bg-gradient-to-b from-zinc-950 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent leading-[1.1] mb-6"
          >
            Master the Markets <br />
            <span className="bg-gradient-to-r from-indigo-500 via-indigo-400 to-indigo-600 bg-clip-text text-transparent">
              Without the Risk.
            </span>
          </motion.h1>

          {/* Subtitle Description */}
          <motion.p
            variants={itemVariants}
            className="text-base sm:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed mb-10 px-4"
          >
            TradeLab is an enterprise-grade real-time paper trading platform. 
            Test your strategies, track metrics with premium analytics, and master 
            live Indian stocks, Forex, and Cryptos with zero capital risk.
          </motion.p>

          {/* CTA Button Actions */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center gap-4.5 w-full sm:w-auto px-4"
          >
            <a
              href="#charts"
              className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white font-semibold shadow-lg shadow-indigo-600/20 dark:shadow-indigo-500/10 hover:shadow-xl hover:shadow-indigo-600/30 active:scale-98 transition-all duration-200"
            >
              Start Paper Trading
              <ArrowRight className="w-5 h-5" />
            </a>

            <a
              href="#live-markets"
              className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/5 hover:bg-zinc-100 dark:hover:bg-white/5 text-zinc-700 dark:text-zinc-300 font-semibold backdrop-blur-sm active:scale-98 transition-all duration-200"
            >
              <Play className="w-4 h-4 text-indigo-500 dark:text-indigo-400 fill-current" />
              Explore Markets
            </a>
          </motion.div>

          {/* Core Badges Row */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-2 md:grid-cols-3 gap-6 sm:gap-12 mt-16 max-w-3xl w-full border-t border-zinc-200 dark:border-zinc-800/80 pt-8 px-4"
          >
            <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-1">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-1">
                <Zap className="w-4.5 h-4.5 fill-current" />
                <span className="font-bold text-lg sm:text-xl text-zinc-900 dark:text-white font-mono">100ms</span>
              </div>
              <span className="text-xs text-zinc-500 dark:text-zinc-500 font-medium uppercase tracking-wider">
                Real-Time Feeds
              </span>
            </div>

            <div className="flex flex-col items-center sm:items-start text-center sm:text-left gap-1">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-1">
                <ShieldCheck className="w-4.5 h-4.5" />
                <span className="font-bold text-lg sm:text-xl text-zinc-900 dark:text-white font-mono">100% Risk Free</span>
              </div>
              <span className="text-xs text-zinc-500 dark:text-zinc-500 font-medium uppercase tracking-wider">
                Paper Trading
              </span>
            </div>

            <div className="col-span-2 md:col-span-1 flex flex-col items-center sm:items-start text-center sm:text-left gap-1">
              <div className="flex items-center justify-center gap-2 text-indigo-600 dark:text-indigo-400 mb-1">
                <Wallet className="w-4.5 h-4.5" />
                <span className="font-bold text-lg sm:text-xl text-zinc-900 dark:text-white font-mono">₹100,000</span>
              </div>
              <span className="text-xs text-zinc-500 dark:text-zinc-500 font-medium uppercase tracking-wider">
                Starting Wallet
              </span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
