"use client";

import { ServiceClient } from "./types";

/**
 * Gateway Service Client
 *
 * The Gateway is the single entry point for all platform API calls.
 * It handles:
 * - Authentication validation
 * - Tenant binding
 * - Authorization checks
 * - Zero-trust enforcement
 * - Routing to backend services
 *
 * Service: services/gateway
 * Routes: /api/v1/*
 */

export interface GatewayHealth {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  uptime: number;
  services: Record<string, ServiceStatus>;
}

export interface ServiceStatus {
  status: "healthy" | "degraded" | "unhealthy";
  latency: number;
  lastCheck: string;
}

export interface GatewayConfig {
  rateLimitPerMinute: number;
  requestTimeoutMs: number;
  enableTracing: boolean;
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  resetAt: string;
}

export class GatewayClient extends ServiceClient {
  /**
   * Check gateway health status
   */
  async getHealth(): Promise<GatewayHealth> {
    return this.get<GatewayHealth>("/gateway/health");
  }

  /**
   * Get current rate limit info
   */
  async getRateLimitInfo(): Promise<RateLimitInfo> {
    return this.get<RateLimitInfo>("/gateway/rate-limit");
  }

  /**
   * Get gateway configuration
   */
  async getConfig(): Promise<GatewayConfig> {
    return this.get<GatewayConfig>("/gateway/config");
  }

  /**
   * Test gateway connectivity
   */
  async ping(): Promise<{ pong: boolean; latency: number }> {
    const start = performance.now();
    await this.get<{ pong: boolean }>("/gateway/ping");
    const latency = performance.now() - start;
    return { pong: true, latency };
  }

  /**
   * Check authentication status
   */
  async checkAuth(): Promise<{ authenticated: boolean; user?: any }> {
    try {
      return await this.get<{ authenticated: boolean; user?: any }>("/auth/me");
    } catch {
      return { authenticated: false };
    }
  }
}

export const gatewayClient = new GatewayClient();
