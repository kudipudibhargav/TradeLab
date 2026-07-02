"use client";

import { useEffect, useRef, useState } from "react";

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
}

export default function FinancialCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const checkTheme = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setTheme(isDark ? "dark" : "light");
    };

    checkTheme();

    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle nodes configuration
    const nodes: Node[] = [];
    const nodeCount = Math.min(60, Math.floor((width * height) / 25000));
    const colors = {
      dark: {
        nodes: "rgba(99, 102, 241, 0.25)",
        lines: "rgba(99, 102, 241, 0.08)",
        grid: "rgba(255, 255, 255, 0.02)",
        green: "rgba(16, 185, 129, 0.12)",
        red: "rgba(244, 63, 94, 0.12)",
        text: "rgba(255, 255, 255, 0.15)",
      },
      light: {
        nodes: "rgba(99, 102, 241, 0.15)",
        lines: "rgba(99, 102, 241, 0.04)",
        grid: "rgba(0, 0, 0, 0.015)",
        green: "rgba(16, 185, 129, 0.06)",
        red: "rgba(244, 63, 94, 0.06)",
        text: "rgba(0, 0, 0, 0.08)",
      },
    };

    // Initialize nodes
    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2 + 1.5,
        color: Math.random() > 0.5 ? "green" : "red",
      });
    }

    // Grid size
    const gridSize = 80;
    let gridOffset = 0;

    // Mouse positions
    const mouse = { x: -9999, y: -9999, radius: 150 };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("resize", handleResize);

    const draw = () => {
      const activeColors = colors[theme];
      ctx.clearRect(0, 0, width, height);

      // 1. Draw Grid Lines
      ctx.strokeStyle = activeColors.grid;
      ctx.lineWidth = 1;

      // Vertical Grid Lines
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Horizontal Grid Lines
      gridOffset = (gridOffset + 0.08) % gridSize;
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 2. Draw Network Nodes & Connections
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];

        // Move node
        node.x += node.vx;
        node.y += node.vy;

        // Bounce off walls
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;

        // Mouse interaction
        if (mouse.x > -9000) {
          const dx = mouse.x - node.x;
          const dy = mouse.y - node.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            // Push particles slightly away
            node.x -= (dx / dist) * force * 1.5;
            node.y -= (dy / dist) * force * 1.5;
          }
        }

        // Draw connections
        for (let j = i + 1; j < nodes.length; j++) {
          const target = nodes[j];
          const dx = node.x - target.x;
          const dy = node.y - target.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 150) {
            const alpha = (150 - dist) / 150;
            ctx.strokeStyle = `rgba(99, 102, 241, ${alpha * (theme === "dark" ? 0.12 : 0.06)})`;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(target.x, target.y);
            ctx.stroke();
          }
        }

        // Draw particle node
        ctx.fillStyle = node.color === "green" ? activeColors.green : activeColors.red;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.size + 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = activeColors.nodes;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Draw random floating candlesticks
      ctx.fillStyle = theme === "dark" ? "rgba(255, 255, 255, 0.01)" : "rgba(0, 0, 0, 0.005)";
      ctx.strokeStyle = theme === "dark" ? "rgba(255, 255, 255, 0.02)" : "rgba(0, 0, 0, 0.01)";

      // Static faint decorative text/coordinates on grids
      ctx.font = "9px monospace";
      ctx.fillStyle = activeColors.text;

      // Draw faint indices at specific intersections
      const interval = 4;
      let count = 0;
      for (let x = gridSize; x < width - gridSize; x += gridSize * interval) {
        for (let y = gridSize; y < height - gridSize; y += gridSize * interval) {
          count++;
          if (count % 3 === 0) {
            const val = ((x * y) % 10000).toFixed(0).padStart(4, "0");
            ctx.fillText(`+${val}`, x + 5, y - 5);
          }
        }
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("resize", handleResize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-0 w-full h-full"
    />
  );
}
