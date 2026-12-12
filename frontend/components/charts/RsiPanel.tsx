"use client";

import { useEffect, useRef } from "react";

interface Candle {
  timestamp: string;
  rsi?: number;
}

interface RsiPanelProps {
  candles: Candle[];
  /** Passed from the parent so the panel repaints when the theme flips. */
  theme?: "light" | "dark";
}

export default function RsiPanel({ candles, theme = "dark" }: RsiPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || candles.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    if (width === 0 || height === 0) return;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const paddingLeft = 15;
    const paddingRight = 55;
    const paddingTop = 10;
    const paddingBottom = 10;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    ctx.clearRect(0, 0, width, height);

    const getX = (idx: number) => {
      const step = chartWidth / Math.max(candles.length - 1, 1);
      return paddingLeft + idx * step;
    };

    const getY = (val: number) => {
      // RSI is strictly 0 to 100
      return paddingTop + chartHeight - (val / 100) * chartHeight;
    };

    const isDark = theme === "dark";
    const colors = {
      threshold: isDark ? "rgba(239, 68, 68, 0.3)" : "rgba(239, 68, 68, 0.4)",
      text: isDark ? "rgba(255, 255, 255, 0.3)" : "rgba(0, 0, 0, 0.4)",
      rsiLine: "rgb(168, 85, 247)",
      filledZone: isDark ? "rgba(168, 85, 247, 0.02)" : "rgba(168, 85, 247, 0.03)",
    };

    // 1. Draw 70 & 30 bands
    ctx.strokeStyle = colors.threshold;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(paddingLeft, getY(70));
    ctx.lineTo(width - paddingRight, getY(70));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(paddingLeft, getY(30));
    ctx.lineTo(width - paddingRight, getY(30));
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Shade the 30-70 zone
    ctx.fillStyle = colors.filledZone;
    ctx.fillRect(paddingLeft, getY(70), chartWidth, getY(30) - getY(70));

    // 3. Axis labels
    ctx.fillStyle = colors.text;
    ctx.font = "8px monospace";
    ctx.fillText("70", width - paddingRight + 8, getY(70) + 3);
    ctx.fillText("50", width - paddingRight + 8, getY(50) + 3);
    ctx.fillText("30", width - paddingRight + 8, getY(30) + 3);

    // 4. RSI line
    ctx.strokeStyle = colors.rsiLine;
    ctx.lineWidth = 1.5;
    ctx.beginPath();

    let started = false;
    candles.forEach((c, idx) => {
      if (c.rsi !== undefined && c.rsi !== null) {
        const x = getX(idx);
        const y = getY(c.rsi);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
    });
    ctx.stroke();
  }, [candles, theme]);

  return (
    <div className="w-full h-full relative">
      <span className="absolute top-2 left-4 text-[8px] font-bold tracking-widest text-zinc-400 uppercase font-mono">
        RSI (14)
      </span>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
