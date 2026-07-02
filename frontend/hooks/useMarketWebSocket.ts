"use client";

import { useEffect, useRef } from "react";
import { useMarketStore } from "@/store/marketStore";

export function useMarketWebSocket() {
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectDelayRef = useRef(1000); // Start with 1s reconnect delay
  
  const { updatePrices, setConnected } = useMarketStore();

  const connect = () => {
    if (socketRef.current?.readyState === WebSocket.OPEN) return;

    const wsUrl = "ws://localhost:8080/ws/market";
    const ws = new WebSocket(wsUrl);
    socketRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connected to market feed.");
      setConnected(true);
      reconnectDelayRef.current = 1000; // Reset delay on successful connection
    };

    ws.onmessage = (event) => {
      try {
        const prices = JSON.parse(event.data);
        if (Array.isArray(prices)) {
          updatePrices(prices);
        }
      } catch (err) {
        console.error("Failed to parse WebSocket message data:", err);
      }
    };

    ws.onclose = (event) => {
      console.log(`WebSocket disconnected: ${event.reason} (Code: ${event.code})`);
      setConnected(false);
      scheduleReconnect();
    };

    ws.onerror = (error) => {
      console.error("WebSocket encountered an error:", error);
      ws.close();
    };
  };

  const scheduleReconnect = () => {
    if (reconnectTimeoutRef.current) return;

    const delay = reconnectDelayRef.current;
    console.log(`Scheduling reconnect in ${delay}ms`);

    reconnectTimeoutRef.current = setTimeout(() => {
      reconnectTimeoutRef.current = null;
      // Exponential backoff capped at 30 seconds
      reconnectDelayRef.current = Math.min(reconnectDelayRef.current * 1.5, 30000);
      connect();
    }, delay);
  };

  useEffect(() => {
    connect();

    return () => {
      // Clean up connections on unmount
      if (socketRef.current) {
        socketRef.current.onclose = null; // Prevent reconnect on intentional close
        socketRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  return null;
}
