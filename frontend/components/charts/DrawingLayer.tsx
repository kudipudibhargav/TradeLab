"use client";

import { useState, useRef, MouseEvent } from "react";
import { useChartStore, DrawingItem } from "@/store/chartStore";

export default function DrawingLayer() {
  const { activeDrawingTool, drawings, addDrawing } = useChartStore();
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [currentPoint, setCurrentPoint] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  if (activeDrawingTool === "cursor") return null;

  // Convert client mouse coordinates to normalized (0.0 to 1.0) coordinates
  const getNormalizedCoords = (e: MouseEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container) return { x: 0, y: 0 };
    const rect = container.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    return { x, y };
  };

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    setIsDrawing(true);
    const coords = getNormalizedCoords(e);
    setStartPoint(coords);
    setCurrentPoint(coords);
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isDrawing) return;
    setCurrentPoint(getNormalizedCoords(e));
  };

  const handleMouseUp = () => {
    if (!isDrawing || !startPoint || !currentPoint) return;
    
    // Calculate distance to verify if it was a real drag, not a simple click
    const dist = Math.hypot(currentPoint.x - startPoint.x, currentPoint.y - startPoint.y);
    if (dist > 0.005) {
      const newDrawing: DrawingItem = {
        id: Math.random().toString(36).substring(7),
        type: activeDrawingTool,
        points: [startPoint, currentPoint],
        color: "rgb(99, 102, 241)", // Indigo stroke
      };
      addDrawing(newDrawing);
    }
    
    setIsDrawing(false);
    setStartPoint(null);
    setCurrentPoint(null);
  };

  // Convert normalized coordinate back to absolute percentage string for SVG
  const toPct = (val: number) => `${(val * 100).toFixed(2)}%`;

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className="absolute inset-0 z-30 cursor-crosshair select-none"
    >
      <svg className="w-full h-full pointer-events-none">
        {/* 1. Render all committed drawings */}
        {drawings.map((drawing) => {
          const p1 = drawing.points[0];
          const p2 = drawing.points[1];

          if (drawing.type === "trendline") {
            return (
              <line
                key={drawing.id}
                x1={toPct(p1.x)}
                y1={toPct(p1.y)}
                x2={toPct(p2.x)}
                y2={toPct(p2.y)}
                stroke={drawing.color}
                strokeWidth="2"
                strokeLinecap="round"
              />
            );
          }

          if (drawing.type === "rectangle") {
            const x = Math.min(p1.x, p2.x);
            const y = Math.min(p1.y, p2.y);
            const w = Math.abs(p1.x - p2.x);
            const h = Math.abs(p1.y - p2.y);
            return (
              <rect
                key={drawing.id}
                x={toPct(x)}
                y={toPct(y)}
                width={toPct(w)}
                height={toPct(h)}
                stroke={drawing.color}
                strokeWidth="2"
                fill="rgba(99, 102, 241, 0.05)"
                rx="2"
              />
            );
          }

          if (drawing.type === "circle") {
            const cx = p1.x;
            const cy = p1.y;
            // Radius calculation relative to average diagonal dimensions
            const dx = Math.abs(p1.x - p2.x);
            const dy = Math.abs(p1.y - p2.y);
            const r = Math.hypot(dx, dy);
            return (
              <circle
                key={drawing.id}
                cx={toPct(cx)}
                cy={toPct(cy)}
                r={toPct(r)}
                stroke={drawing.color}
                strokeWidth="2"
                fill="rgba(99, 102, 241, 0.05)"
              />
            );
          }

          return null;
        })}

        {/* 2. Render active drawing preview */}
        {isDrawing && startPoint && currentPoint && (
          <>
            {activeDrawingTool === "trendline" && (
              <line
                x1={toPct(startPoint.x)}
                y1={toPct(startPoint.y)}
                x2={toPct(currentPoint.x)}
                y2={toPct(currentPoint.y)}
                stroke="rgb(99, 102, 241)"
                strokeWidth="2"
                strokeDasharray="4,4"
              />
            )}
            {activeDrawingTool === "rectangle" && (
              <rect
                x={toPct(Math.min(startPoint.x, currentPoint.x))}
                y={toPct(Math.min(startPoint.y, currentPoint.y))}
                width={toPct(Math.abs(startPoint.x - currentPoint.x))}
                height={toPct(Math.abs(startPoint.y - currentPoint.y))}
                stroke="rgb(99, 102, 241)"
                strokeWidth="2"
                strokeDasharray="4,4"
                fill="rgba(99, 102, 241, 0.02)"
                rx="2"
              />
            )}
            {activeDrawingTool === "circle" && (
              <circle
                cx={toPct(startPoint.x)}
                cy={toPct(startPoint.y)}
                r={toPct(Math.hypot(startPoint.x - currentPoint.x, startPoint.y - currentPoint.y))}
                stroke="rgb(99, 102, 241)"
                strokeWidth="2"
                strokeDasharray="4,4"
                fill="rgba(99, 102, 241, 0.02)"
              />
            )}
          </>
        )}
      </svg>
    </div>
  );
}
