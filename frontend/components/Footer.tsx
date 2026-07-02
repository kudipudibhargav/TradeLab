import { TrendingUp, Twitter, Github, Linkedin, MessageSquare } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800/80 bg-zinc-100/40 dark:bg-black/20 py-16 relative overflow-hidden select-none z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Upper Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Logo & Description */}
          <div className="md:col-span-2 flex flex-col gap-4">
            <a href="#" className="flex items-center gap-2.5">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-650/10">
                <TrendingUp className="w-4.5 h-4.5" />
              </div>
              <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-zinc-950 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
                Trade<span className="text-indigo-500">Lab</span>
              </span>
            </a>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-sm leading-relaxed">
              TradeLab is a next-generation paper trading simulation suite. We provide real-time pricing feeds, technical overlays, backtesting modules, and advanced trade analytics for training financial markets process.
            </p>
          </div>

          {/* Site links */}
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
              Product
            </span>
            <div className="flex flex-col gap-2">
              <a href="#features" className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-indigo-500 dark:hover:text-white transition-colors">Features</a>
              <a href="#live-markets" className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-indigo-500 dark:hover:text-white transition-colors">Live Markets</a>
              <a href="#charts" className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-indigo-500 dark:hover:text-white transition-colors">Charting Terminal</a>
              <a href="#portfolio" className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-indigo-500 dark:hover:text-white transition-colors">Portfolio</a>
            </div>
          </div>

          {/* Resources / Community */}
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono">
              Legal
            </span>
            <div className="flex flex-col gap-2">
              <a href="#terms" className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-indigo-500 dark:hover:text-white transition-colors">Terms of Service</a>
              <a href="#privacy" className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-indigo-500 dark:hover:text-white transition-colors">Privacy Policy</a>
              <a href="#cookies" className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-indigo-500 dark:hover:text-white transition-colors">Cookie Preferences</a>
            </div>
          </div>
        </div>

        {/* Lower Row: Disclaimer & Copyright */}
        <div className="border-t border-zinc-200 dark:border-zinc-800/80 pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl text-center md:text-left">
            <span className="text-[10px] font-bold uppercase text-zinc-400 dark:text-zinc-500 font-mono">
              Risk Disclosure
            </span>
            <p className="text-[10px] sm:text-xs text-zinc-500 dark:text-zinc-500 leading-relaxed">
              Paper trading simulations are provided for educational and analytical purposes only. TradeLab does not offer financial advice or execute trades on real exchanges. Simulating positive outcomes on paper is no guarantee of returns under real market liquidity, slippage, and execution speeds.
            </p>
          </div>

          {/* Social icons */}
          <div className="flex items-center gap-4">
            <a href="#" className="p-2 rounded-lg bg-zinc-200/50 dark:bg-zinc-900 text-zinc-500 hover:text-indigo-500 dark:hover:text-white transition-colors" aria-label="Twitter">
              <Twitter className="w-4 h-4" />
            </a>
            <a href="#" className="p-2 rounded-lg bg-zinc-200/50 dark:bg-zinc-900 text-zinc-500 hover:text-indigo-500 dark:hover:text-white transition-colors" aria-label="GitHub">
              <Github className="w-4 h-4" />
            </a>
            <a href="#" className="p-2 rounded-lg bg-zinc-200/50 dark:bg-zinc-900 text-zinc-500 hover:text-indigo-500 dark:hover:text-white transition-colors" aria-label="LinkedIn">
              <Linkedin className="w-4 h-4" />
            </a>
            <a href="#" className="p-2 rounded-lg bg-zinc-200/50 dark:bg-zinc-900 text-zinc-500 hover:text-indigo-500 dark:hover:text-white transition-colors" aria-label="Discord">
              <MessageSquare className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center mt-12 text-[10px] text-zinc-400 dark:text-zinc-500 font-mono">
          © {new Date().getFullYear()} TradeLab Inc. All rights reserved.
        </div>

      </div>
    </footer>
  );
}
