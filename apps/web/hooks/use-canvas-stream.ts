"use client";

import { useEffect, useState, useRef } from "react";
import type {} from "@/components/canvas/interactive-canvas-surface";

export interface CanvasStreamEvent {
  type: "init" | "ping" | "signal" | "sync" | "proposal" | "node_update" | "canvas_hydrate" | "invalidation" | "projection.updated";
  data: any;
  timestamp: string;
}

export type StreamStatus = "connecting" | "connected" | "disconnected" | "error";

export function useCanvasStream(domain?: string, onEvent?: (event: CanvasStreamEvent) => void) {
  const [status, setStatus] = useState<StreamStatus>("connecting");
  const [lastPing, setLastPing] = useState<number | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  useEffect(() => {
    if (typeof window === "undefined" || typeof EventSource === "undefined") {
      setStatus("disconnected");
      return;
    }

    setStatus("connecting");
    setLastPing(null);
    const url = `/api/canvas/stream?domain=${encodeURIComponent(domain || "general")}`;
    const es = new EventSource(url);
    eventSourceRef.current = es;

    es.onopen = () => {
      setStatus("connected");
    };

    es.onerror = () => {
      setStatus("disconnected");
    };

    // Listen for custom events
    es.addEventListener("init", (e) => {
      try {
        const payload = JSON.parse(e.data);
        setStatus("connected");
        onEventRef.current?.({ type: "init", data: payload, timestamp: new Date().toISOString() });
      } catch { /* noop */ }
    });

    es.addEventListener("ping", (e) => {
      try {
        const payload = JSON.parse(e.data);
        setLastPing(payload.ts || Date.now());
        setStatus("connected");
      } catch { /* noop */ }
    });

    es.addEventListener("signal", (e) => {
      try {
        const payload = JSON.parse(e.data);
        onEventRef.current?.({
          type: "signal",
          data: payload,
          timestamp: new Date().toISOString(),
        });
      } catch { /* noop */ }
    });

    es.addEventListener("proposal", (e) => {
      try {
        const payload = JSON.parse(e.data);
        onEventRef.current?.({
          type: "proposal",
          data: payload,
          timestamp: new Date().toISOString(),
        });
      } catch { /* noop */ }
    });

    es.addEventListener("sync", (e) => {
      try {
        const payload = JSON.parse(e.data);
        onEventRef.current?.({ type: "sync", data: payload, timestamp: new Date().toISOString() });
      } catch { /* noop */ }
    });

    es.addEventListener("canvas_hydrate", (e) => {
      try {
        const payload = JSON.parse(e.data);
        onEventRef.current?.({
          type: "canvas_hydrate",
          data: payload,
          timestamp: new Date().toISOString(),
        });
      } catch { /* noop */ }
    });


    // Gateway transports the stream. It does not own which projection changed.
    // Never synthesize data updates from a missing or malformed event.
    for (const type of ["invalidation", "node_update", "projection.updated"] as const) {
      es.addEventListener(type, (e) => {
        try {
          const payload = JSON.parse((e as MessageEvent).data);
          onEventRef.current?.({ type, data: payload, timestamp: new Date().toISOString() });
        } catch { /* Ignore malformed events without replacing authorized records. */ }
      });
    }

    return () => {
      es.close();
      eventSourceRef.current = null;
    };
  }, [domain]);

  return {
    status,
    isConnected: status === "connected",
    lastPing,
  };
}
