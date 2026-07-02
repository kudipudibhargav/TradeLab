"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    question: "What is TradeLab?",
    answer: "TradeLab is a high-performance paper trading application designed to simulate financial market operations. It offers real-time indices, crypto, and forex charts, allowing users to backtest strategies, execute trades, and check risk ratios without investing real money.",
  },
  {
    question: "Do I trade with real money?",
    answer: "No. TradeLab is strictly a simulation platform. Every new user receives a virtual balance of ₹100,000 to practice and learn. There is no real capital risk, and no actual deposits are required.",
  },
  {
    question: "Where do you get the live market data feeds?",
    answer: "We source our feeds from mock WebSockets and live APIs configured on our Spring Boot backend. Our backend maps prices at 100ms intervals, giving you a true replication of volatility and spread spreads.",
  },
  {
    question: "Can I reset my virtual balance?",
    answer: "Yes. From the admin panel or your profile settings, you can reset your wallet back to the default ₹100,000 virtual balance. This allows you to restart clean and track fresh metrics.",
  },
  {
    question: "What indicators are supported on your charts?",
    answer: "Our charts support major overlays and indicators including RSI (Relative Strength Index), MACD, EMA (Exponential Moving Average), SMA, Bollinger Bands, ATR, VWAP, Ichimoku Clouds, and Fibonacci Retracement levels.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-24 relative overflow-hidden bg-white dark:bg-zinc-950/20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Title */}
        <div className="text-center mb-16">
          <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-3">
            Questions
          </h2>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-b from-zinc-950 to-zinc-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent">
            Frequently Asked Questions
          </h3>
        </div>

        {/* Accordions */}
        <div className="flex flex-col gap-4">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="glass-panel rounded-2xl border border-zinc-200/60 dark:border-zinc-800/50 overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => toggleFAQ(idx)}
                  className="w-full flex items-center justify-between p-5 text-left font-semibold text-sm sm:text-base text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100/40 dark:hover:bg-zinc-900/10 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-indigo-500 flex-shrink-0" />
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-zinc-400 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-indigo-500" : ""
                    }`}
                  />
                </button>

                {/* Smooth collapse container */}
                <div
                  className={`transition-all duration-300 ease-in-out overflow-hidden ${
                    isOpen ? "max-h-[300px] border-t border-zinc-200 dark:border-zinc-800/80" : "max-h-0"
                  }`}
                >
                  <p className="p-5 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed bg-zinc-500/[0.01]">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
