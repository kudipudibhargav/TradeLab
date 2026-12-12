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
        color: "rgb(99, 102, 241)",
      };
      addDrawing(newDrawing);
    }

    setIsDrawing(false);
    setStartPoint(null);
    setCurrentPoint(null);
  };

  // Normalized coordinates need to be relative to the SVG viewBox, not percentages:
  // percentage radii on <circle> and width/height on <rect> are resolved against the
  // containing block in a way the browser handles inconsistently. Using a fixed
  // viewBox and unit coordinates keeps drawings correctly positioned on resize.
  const VB = 1000;
  const toUnit = (val: number) => Number((val * VB).toFixed(2));

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className="absolute inset-0 z-30 cursor-crosshair select-none"
    >
      <svg
        className="w-full h-full pointer-events-none"
        viewBox={`0 0 ${VB} ${VB}`}
        preserveAspectRatio="none"
      >
        {/* 1. Committed drawings */}
        {drawings.map((drawing) => {
          const p1 = drawing.points[0];
          const p2 = drawing.points[1];

          if (drawing.type === "trendline") {
            return (
              <line
                key={drawing.id}
                x1={toUnit(p1.x)}
                y1={toUnit(p1.y)}
                x2={toUnit(p2.x)}
                y2={toUnit(p2.y)}
                stroke={drawing.color}
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
              />
            );
          }

          if (drawing.type === "rectangle") {
            const x = Math.min(p1.x, p2.x);
            const y = Math.min(p1.y, p2.y);
            return (
              <rect
                key={drawing.id}
                x={toUnit(x)}
                y={toUnit(y)}
                width={toUnit(Math.abs(p1.x - p2.x))}
                height={toUnit(Math.abs(p1.y - p2.y))}
                stroke={drawing.color}
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                fill="rgba(99, 102, 241, 0.05)"
                rx="2"
              />
            );
          }

          if (drawing.type === "circle") {
            const r = Math.hypot(p1.x - p2.x, p1.y - p2.y);
            return (
              <ellipse
                key={drawing.id}
                cx={toUnit(p1.x)}
                cy={toUnit(p1.y)}
                rx={toUnit(r)}
                ry={toUnit(r)}
                stroke={drawing.color}
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                fill="rgba(99, 102, 241, 0.05)"
              />
            );
          }

          return null;
        })}

        {/* 2. Live preview of the drawing in progress */}
        {isDrawing && startPoint && currentPoint && (
          <>
            {activeDrawingTool === "trendline" && (
              <line
                x1={toUnit(startPoint.x)}
                y1={toUnit(startPoint.y)}
                x2={toUnit(currentPoint.x)}
                y2={toUnit(currentPoint.y)}
                stroke="rgb(99, 102, 241)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="4,4"
              />
            )}
            {activeDrawingTool === "rectangle" && (
              <rect
                x={toUnit(Math.min(startPoint.x, currentPoint.x))}
                y={toUnit(Math.min(startPoint.y, currentPoint.y))}
                width={toUnit(Math.abs(startPoint.x - currentPoint.x))}
                height={toUnit(Math.abs(startPoint.y - currentPoint.y))}
                stroke="rgb(99, 102, 241)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="4,4"
                fill="rgba(99, 102, 241, 0.02)"
              />
            )}
            {activeDrawingTool === "circle" && (
              <ellipse
                cx={toUnit(startPoint.x)}
                cy={toUnit(startPoint.y)}
                rx={toUnit(Math.hypot(startPoint.x - currentPoint.x, startPoint.y - currentPoint.y))}
                ry={toUnit(Math.hypot(startPoint.x - currentPoint.x, startPoint.y - currentPoint.y))}
                stroke="rgb(99, 102, 241)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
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
