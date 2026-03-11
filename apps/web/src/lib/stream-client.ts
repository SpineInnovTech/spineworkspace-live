/**
 * Stream Client — Real-time WebSocket/SSE connection to Stream Gateway
 *
 * Architecture v3.5: Stream Gateway uses Durable Objects for:
 * - SignalStreamDO: Tenant-scoped signal broadcasting
 * - PresenceDO: User presence tracking per room
 * - RoomDO: Collaboration rooms
 *
 * Routes (via Gateway → BFF): /stream/ws/signals, /stream/sse/signals
 */

import { getStreamUrl, getApiBaseUrl } from "./api-client";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface StreamMessage {
  type: "signal" | "presence" | "update" | "notification" | "cursor" | "typing" | "analytics";
  channel: string;
  payload: unknown;
  sender_id?: string;
  timestamp: number;
}

export interface AnalyticsStreamEvent {
  type: "conversion_batch" | "performance_alert" | "funnel_update" | "heartbeat";
  events?: unknown[];
  alert?: { metric: string; value: number; threshold: number };
  ts?: number;
}

export type StreamStatus = "connecting" | "connected" | "disconnected" | "error";

// ─── Signal Stream (WebSocket) ───────────────────────────────────────────────

export class SignalStream {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelay = 1000;
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
  private listeners = new Map<string, Set<(data: StreamMessage) => void>>();
  private statusListeners = new Set<(status: StreamStatus) => void>();
  private _status: StreamStatus = "disconnected";

  constructor(
    private tenantId: string,
    private userId: string,
    private channels: string[] = ["signal.*"],
    private getToken?: () => string | null
  ) {}

  get status(): StreamStatus {
    return this._status;
  }

  /** Connect to the signal stream WebSocket */
  connect(): void {
    const baseUrl = getStreamUrl() || getApiBaseUrl();
    if (!baseUrl) {
      console.warn("[SignalStream] No stream URL configured — skipping connection");
      return;
    }

    const wsBase = baseUrl.replace(/^http/, "ws");
    const path = wsBase.includes("/stream") ? "/ws/signals" : "/stream/ws/signals";
    const wsUrl = `${wsBase.replace(/\/$/, "")}${path.startsWith("/") ? "" : "/"}${path}`;
    const params = new URLSearchParams({
      tenantId: this.tenantId,
      userId: this.userId,
      channels: this.channels.join(","),
    });

    const token = this.getToken?.();
    if (token) params.set("token", token);

    this.setStatus("connecting");

    try {
      this.ws = new WebSocket(`${wsUrl}?${params}`);

      this.ws.onopen = () => {
        console.log("[SignalStream] Connected");
        this.setStatus("connected");
        this.reconnectAttempts = 0;
        this.startHeartbeat();
      };

      this.ws.onmessage = (event) => {
        try {
          const msg: StreamMessage = JSON.parse(event.data);
          this.dispatch(msg.channel, msg);
          this.dispatch("*", msg);
        } catch (err) {
          console.warn("[SignalStream] Failed to parse message:", event.data);
        }
      };

      this.ws.onclose = (event) => {
        console.log("[SignalStream] Disconnected:", event.code, event.reason);
        this.setStatus("disconnected");
        this.stopHeartbeat();
        this.attemptReconnect();
      };

      this.ws.onerror = () => {
        this.setStatus("error");
      };
    } catch (err) {
      console.error("[SignalStream] Connection failed:", err);
      this.setStatus("error");
      this.attemptReconnect();
    }
  }

  disconnect(): void {
    this.reconnectAttempts = this.maxReconnectAttempts;
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close(1000, "Client disconnect");
      this.ws = null;
    }
    this.setStatus("disconnected");
  }

  /** Subscribe to a channel pattern */
  on(channel: string, callback: (data: StreamMessage) => void): () => void {
    if (!this.listeners.has(channel)) {
      this.listeners.set(channel, new Set());
    }
    this.listeners.get(channel)!.add(callback);
    return () => this.listeners.get(channel)?.delete(callback);
  }

  onStatus(callback: (status: StreamStatus) => void): () => void {
    this.statusListeners.add(callback);
    return () => this.statusListeners.delete(callback);
  }

  send(data: unknown): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    }
  }

  private dispatch(channel: string, data: StreamMessage): void {
    this.listeners.get(channel)?.forEach((cb) => {
      try {
        cb(data);
      } catch (err) {
        console.error("[SignalStream] Listener error:", err);
      }
    });
  }

  private setStatus(status: StreamStatus): void {
    this._status = status;
    this.statusListeners.forEach((cb) => {
      try {
        cb(status);
      } catch {
        /* noop */
      }
    });
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: "ping" }));
      }
    }, 30000);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) return;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts);
    this.reconnectAttempts++;
    setTimeout(() => {
      if (this._status !== "connected") this.connect();
    }, delay);
  }
}

// ─── React Hook: createSignalStream ───────────────────────────────────────────

export function createSignalStream(config: {
  tenantId: string;
  userId: string;
  channels?: string[];
  getToken?: () => string | null;
}): SignalStream {
  return new SignalStream(
    config.tenantId,
    config.userId,
    config.channels || ["signal.*"],
    config.getToken
  );
}

/**
 * Create a signal stream pre-configured for the analytics channel.
 * Subscribes to real-time conversion events, performance alerts, and funnel updates.
 */
export function createAnalyticsStream(config: {
  tenantId: string;
  userId: string;
  getToken?: () => string | null;
  onConversion?: (events: unknown[]) => void;
  onPerformanceAlert?: (alert: { metric: string; value: number; threshold: number }) => void;
}): SignalStream {
  const stream = new SignalStream(
    config.tenantId,
    config.userId,
    ["analytics", "analytics.*", "signal.*"],
    config.getToken
  );

  stream.on("analytics", (msg: StreamMessage) => {
    const payload = msg.payload as { data?: AnalyticsStreamEvent } & AnalyticsStreamEvent;
    const event = payload?.data || payload;
    if (event.type === "conversion_batch" && event.events && config.onConversion) {
      config.onConversion(event.events);
    }
    if (event.type === "performance_alert" && event.alert && config.onPerformanceAlert) {
      config.onPerformanceAlert(event.alert);
    }
  });

  return stream;
}
