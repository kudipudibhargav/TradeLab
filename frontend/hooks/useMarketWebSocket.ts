"use client";

import { useEffect, useRef, useCallback } from "react";
import { useMarketStore } from "@/store/marketStore";

/**
 * WebSocket URL for the market feed.
 *
 * Derived from NEXT_PUBLIC_API_BASE_URL so a deployed frontend does not try to
 * open ws://localhost:8080 from a user's browser.
 */
function resolveWsUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_WS_URL;
  if (explicit) return explicit;

  const apiBase =
    process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:8080";

  if (typeof window !== "undefined" && window.location.protocol === "https:") {
    // Upgrading an http:// API base to wss when the page itself is https
    return apiBase.replace(/^https:/, "wss:").replace(/^http:/, "wss:") + "/ws/market";
  }

  return apiBase.replace(/^http:/, "ws:").replace(/^https:/, "wss:") + "/ws/market";
}

export function useMarketWebSocket() {
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectDelayRef = useRef(1000);
  const isUnmountedRef = useRef(false);

  const { updatePrices, setConnected } = useMarketStore();

  const scheduleReconnect = useCallback(() => {
    if (isUnmountedRef.current) return;
    if (reconnectTimeoutRef.current) return;

    const delay = reconnectDelayRef.current;

    reconnectTimeoutRef.current = setTimeout(() => {
      reconnectTimeoutRef.current = null;
      reconnectDelayRef.current = Math.min(reconnectDelayRef.current * 1.5, 30000);
      connectRef.current();
    }, delay);
  }, []);

  const connect = useCallback(() => {
    if (isUnmountedRef.current) return;
    if (socketRef.current?.readyState === WebSocket.OPEN) return;
    if (socketRef.current?.readyState === WebSocket.CONNECTING) return;

    // Avoid stacking sockets if a previous one is still open
    if (socketRef.current) {
      socketRef.current.onclose = null;
      socketRef.current.onerror = null;
      socketRef.current.close();
    }

    const ws = new WebSocket(resolveWsUrl());
    socketRef.current = ws;

    ws.onopen = () => {
      if (isUnmountedRef.current) {
        ws.close();
        return;
      }
      setConnected(true);
      reconnectDelayRef.current = 1000;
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

    ws.onclose = () => {
      setConnected(false);
      if (!isUnmountedRef.current) {
        scheduleReconnect();
      }
    };

    ws.onerror = () => {
      // Do NOT call ws.close() here: that fires onclose, which already schedules
      // the reconnect. Calling it here was what produced the double reconnect loop.
      setConnected(false);
    };
  }, [setConnected, scheduleReconnect, updatePrices]);

  // Keep a stable reference for the timeout callback without re-creating it
  const connectRef = useRef(connect);
  useEffect(() => {
    connectRef.current = connect;
  }, [connect]);

  useEffect(() => {
    isUnmountedRef.current = false;
    connect();

    return () => {
      isUnmountedRef.current = true;
      if (socketRef.current) {
        socketRef.current.onclose = null;
        socketRef.current.onerror = null;
        socketRef.current.close();
        socketRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, [connect]);

  return null;
}
