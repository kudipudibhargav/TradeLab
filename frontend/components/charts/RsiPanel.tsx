"use client";

import { useEffect, useRef } from "react";

interface Candle {
  timestamp: string;
  rsi?: number;
}

interface RsiPanelProps {
  candles: Candle[];
}

export default function RsiPanel({ candles }: RsiPanelProps) {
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
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const paddingLeft = 15;
    const paddingRight = 55;
    const paddingTop = 10;
    const paddingBottom = 10;

    const chartWidth = width - paddingLeft - paddingRight;
    const chartHeight = height - paddingTop - paddingBottom;

    ctx.clearRect(0, 0, width, height);

    // Coordinate conversion
    const getX = (idx: number) => {
      const step = chartWidth / (candles.length - 1);
      return paddingLeft + idx * step;
    };

    const getY = (val: number) => {
      // RSI is strictly 0 to 100
      return paddingTop + chartHeight - (val / 100) * chartHeight;
    };

    const isDark = document.documentElement.classList.contains("dark");
    const colors = {
      grid: isDark ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.035)",
      threshold: isDark ? "rgba(239, 68, 68, 0.3)" : "rgba(239, 68, 68, 0.4)", // red dashed lines for 70/30
      text: isDark ? "rgba(255, 255, 255, 0.3)" : "rgba(0, 0, 0, 0.4)",
      rsiLine: "rgb(168, 85, 247)", // Purple-500
      filledZone: isDark ? "rgba(168, 85, 247, 0.02)" : "rgba(168, 85, 247, 0.03)",
    };

    // 1. Draw 70 & 30 bands
    ctx.strokeStyle = colors.threshold;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;

    // 70 Line
    ctx.beginPath();
    ctx.moveTo(paddingLeft, getY(70));
    ctx.lineTo(width - paddingRight, getY(70));
    ctx.stroke();

    // 30 Line
    ctx.beginPath();
    ctx.moveTo(paddingLeft, getY(30));
    ctx.lineTo(width - paddingRight, getY(30));
    ctx.stroke();
    ctx.setLineDash([]); // Reset

    // 2. Draw Shade inside 30-70 zone
    ctx.fillStyle = colors.filledZone;
    ctx.fillRect(paddingLeft, getY(70), chartWidth, getY(30) - getY(70));

    // 3. Draw Axis Labels on right
    ctx.fillStyle = colors.text;
    ctx.font = "8px monospace";
    ctx.fillText("70", width - paddingRight + 8, getY(70) + 3);
    ctx.fillText("50", width - paddingRight + 8, getY(50) + 3);
    ctx.fillText("30", width - paddingRight + 8, getY(30) + 3);

    // 4. Draw RSI Line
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

  }, [candles]);

  return (
    <div className="w-full h-full relative">
      <span className="absolute top-2 left-4 text-[8px] font-bold tracking-widest text-zinc-400 uppercase font-mono">
        RSI (14)
      </span>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
