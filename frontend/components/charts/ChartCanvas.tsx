"use client";

import { useEffect, useRef } from "react";
import { useChartStore } from "@/store/chartStore";

interface Candle {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  sma?: number;
  ema?: number;
  bbUpper?: number;
  bbMiddle?: number;
  bbLower?: number;
}

interface ChartCanvasProps {
  candles: Candle[];
}

export default function ChartCanvas({ candles }: ChartCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { chartType, showEMA, showSMA, showBollinger } = useChartStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || candles.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle high-DPR (retina) screens to prevent blurring
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Padding inside canvas
    const paddingLeft = 15;
    const paddingRight = 55;
    const paddingTop = 25;
    const paddingBottom = 15;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    ctx.clearRect(0, 0, width, height);

    // 1. Calculate price range bounds
    const closes = candles.map((c) => c.close);
    const highs = candles.map((c) => c.high);
    const lows = candles.map((c) => c.low);

    let minPrice = Math.min(...lows);
    let maxPrice = Math.max(...highs);

    // Factor in Bollinger Bands when calculating scale
    if (showBollinger) {
      const bbLows = candles.map((c) => c.bbLower).filter((v): v is number => v !== undefined && v !== null);
      const bbHighs = candles.map((c) => c.bbUpper).filter((v): v is number => v !== undefined && v !== null);
      if (bbLows.length > 0) minPrice = Math.min(minPrice, ...bbLows);
      if (bbHighs.length > 0) maxPrice = Math.max(maxPrice, ...bbHighs);
    }

    // Add 10% margins to top and bottom of chart axis
    const priceDiff = maxPrice - minPrice || 1;
    minPrice -= priceDiff * 0.05;
    maxPrice += priceDiff * 0.05;
    const finalDiff = maxPrice - minPrice;

    // Coordinate conversion helpers
    const getX = (idx: number) => {
      const step = chartWidth / (candles.length - 1);
      return paddingLeft + idx * step;
    };

    const getY = (price: number) => {
      return paddingTop + chartHeight - ((price - minPrice) / finalDiff) * chartHeight;
    };

    // Determine theme (light/dark)
    const isDark = document.documentElement.classList.contains("dark");
    const colors = {
      grid: isDark ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.035)",
      axis: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.2)",
      text: isDark ? "rgba(255, 255, 255, 0.4)" : "rgba(0, 0, 0, 0.5)",
      green: "rgb(16, 185, 129)",
      red: "rgb(244, 63, 94)",
      greenFill: "rgba(16, 185, 129, 0.12)",
      redFill: "rgba(244, 63, 94, 0.12)",
      lineColor: "rgb(99, 102, 241)",
      areaGradStart: "rgba(99, 102, 241, 0.2)",
      areaGradEnd: "rgba(99, 102, 241, 0.0)",
    };

    // 2. Draw Horizontal Grid lines & Price axis text
    ctx.strokeStyle = colors.grid;
    ctx.fillStyle = colors.text;
    ctx.font = "9px monospace";
    ctx.lineWidth = 1;

    const gridLines = 5;
    for (let i = 0; i <= gridLines; i++) {
      const price = minPrice + (i / gridLines) * finalDiff;
      const y = getY(price);

      // Draw Grid Line
      ctx.beginPath();
      ctx.moveTo(paddingLeft, y);
      ctx.lineTo(width - paddingRight, y);
      ctx.stroke();

      // Draw Price Label on right axis
      ctx.fillText(price.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 2 }), width - paddingRight + 5, y + 3);
    }

    // 3. Draw Volume bars (rendered in background)
    const maxVolume = Math.max(...candles.map((c) => c.volume)) || 1;
    candles.forEach((candle, idx) => {
      const x = getX(idx);
      const isUp = candle.close >= candle.open;
      const barHeight = (candle.volume / maxVolume) * (chartHeight * 0.25); // Max 25% height
      const y = paddingTop + chartHeight - barHeight;

      ctx.fillStyle = isUp ? colors.greenFill : colors.redFill;
      ctx.fillRect(x - 3, y, 6, barHeight);
    });

    // 4. Draw Bollinger Bands Overlay
    if (showBollinger) {
      // Draw Bands Fill
      ctx.fillStyle = "rgba(99, 102, 241, 0.02)";
      ctx.beginPath();
      candles.forEach((c, idx) => {
        if (c.bbUpper !== undefined && c.bbUpper !== null) {
          const x = getX(idx);
          const y = getY(c.bbUpper);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      });
      for (let i = candles.length - 1; i >= 0; i--) {
        const c = candles[i];
        if (c.bbLower !== undefined && c.bbLower !== null) {
          ctx.lineTo(getX(i), getY(c.bbLower));
        }
      }
      ctx.closePath();
      ctx.fill();

      // Draw Upper Band line
      ctx.strokeStyle = "rgba(99, 102, 241, 0.4)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      candles.forEach((c, idx) => {
        if (c.bbUpper !== undefined && c.bbUpper !== null) {
          const x = getX(idx);
          const y = getY(c.bbUpper);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      });
      ctx.stroke();

      // Draw Lower Band line
      ctx.beginPath();
      candles.forEach((c, idx) => {
        if (c.bbLower !== undefined && c.bbLower !== null) {
          const x = getX(idx);
          const y = getY(c.bbLower);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
      ctx.setLineDash([]); // Reset
    }

    // 5. Draw Primary Chart (Candles, Line, or Area)
    if (chartType === "candle") {
      // Draw Candlesticks
      candles.forEach((candle, idx) => {
        const x = getX(idx);
        const yOpen = getY(candle.open);
        const yClose = getY(candle.close);
        const yHigh = getY(candle.high);
        const yLow = getY(candle.low);
        const isUp = candle.close >= candle.open;

        ctx.strokeStyle = isUp ? colors.green : colors.red;
        ctx.fillStyle = isUp ? colors.green : colors.red;
        ctx.lineWidth = 1.25;

        // Draw wick
        ctx.beginPath();
        ctx.moveTo(x, yHigh);
        ctx.lineTo(x, yLow);
        ctx.stroke();

        // Draw body
        const rectWidth = 7;
        const rectHeight = Math.max(1.5, Math.abs(yOpen - yClose));
        ctx.fillRect(x - rectWidth / 2, Math.min(yOpen, yClose), rectWidth, rectHeight);
      });
    } else if (chartType === "line") {
      // Draw Line Chart
      ctx.strokeStyle = colors.lineColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      candles.forEach((candle, idx) => {
        const x = getX(idx);
        const y = getY(candle.close);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    } else if (chartType === "area") {
      // Draw Area Outline
      ctx.strokeStyle = colors.lineColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      candles.forEach((candle, idx) => {
        const x = getX(idx);
        const y = getY(candle.close);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Draw Area Fill
      const grad = ctx.createLinearGradient(0, paddingTop, 0, paddingTop + chartHeight);
      grad.addColorStop(0, colors.areaGradStart);
      grad.addColorStop(1, colors.areaGradEnd);
      ctx.fillStyle = grad;
      ctx.lineTo(getX(candles.length - 1), paddingTop + chartHeight);
      ctx.lineTo(getX(0), paddingTop + chartHeight);
      ctx.closePath();
      ctx.fill();
    }

    // 6. Draw EMA Overlay
    if (showEMA) {
      ctx.strokeStyle = "#f59e0b"; // Amber color
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      let first = true;
      candles.forEach((c, idx) => {
        if (c.ema !== undefined && c.ema !== null) {
          const x = getX(idx);
          const y = getY(c.ema);
          if (first) {
            ctx.moveTo(x, y);
            first = false;
          } else {
            ctx.lineTo(x, y);
          }
        }
      });
      ctx.stroke();
    }

    // 7. Draw SMA Overlay
    if (showSMA) {
      ctx.strokeStyle = "#3b82f6"; // Blue color
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      let first = true;
      candles.forEach((c, idx) => {
        if (c.sma !== undefined && c.sma !== null) {
          const x = getX(idx);
          const y = getY(c.sma);
          if (first) {
            ctx.moveTo(x, y);
            first = false;
          } else {
            ctx.lineTo(x, y);
          }
        }
      });
      ctx.stroke();
    }

  }, [candles, chartType, showEMA, showSMA, showBollinger]);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
}
