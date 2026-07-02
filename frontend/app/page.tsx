"use client";

import Navbar from "@/components/Navbar";
import FinancialCanvas from "@/components/FinancialCanvas";
import LiveTicker from "@/components/LiveTicker";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import LiveMarketsPreview from "@/components/LiveMarketsPreview";
import ChartsPreview from "@/components/ChartsPreview";
import PortfolioPreview from "@/components/PortfolioPreview";
import AnalyticsPreview from "@/components/AnalyticsPreview";
import ReplayBacktestPreview from "@/components/ReplayBacktestPreview";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import { useMarketWebSocket } from "@/hooks/useMarketWebSocket";

export default function Home() {
  // Establish real-time WebSocket connection to the market data feed
  useMarketWebSocket();

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden">
      {/* Dynamic Animated Financial Background Canvas */}
      <FinancialCanvas />

      {/* Global Navigation Bar */}
      <Navbar />

      {/* Main Content Layout */}
      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <Hero />

        {/* Live Prices Ticker Marquee */}
        <LiveTicker />

        {/* Core Ecosystem Features Grid */}
        <Features />

        {/* Live Markets Table & Sparklines */}
        <LiveMarketsPreview />

        {/* Charting Terminal Mockup (Indicators & Drawing Tools) */}
        <ChartsPreview />

        {/* Portfolio Positions Table & SVG Equity Curve */}
        <PortfolioPreview />

        {/* Strategy Analytics Metrics (Sharpe, Drawdown, Profit Factor) */}
        <AnalyticsPreview />

        {/* Candle Replay controls & Algorithmic Backtesting Panel */}
        <ReplayBacktestPreview />

        {/* FAQ Accordion Section */}
        <FAQ />
      </main>

      {/* Professional Legal & Links Footer */}
      <Footer />
    </div>
  );
}
