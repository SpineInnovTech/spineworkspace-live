"use client";

import { ServiceClient, type PaginatedResponse } from "./types";

/**
 * Observability Service Client
 *
 * Manages:
 * - Health metrics & uptime
 * - Performance traces
 * - Usage analytics
 * - Security events
 *
 * Services: services/observability, services/audit, services/telemetry, services/signals
 * Routes: /api/v1/observability/*
 */

export interface SystemHealth {
  timestamp: string;
  status: "healthy" | "degraded" | "unhealthy";
  uptime: number;
  services: Record<string, ServiceHealth>;
  lastCheckAt: string;
}

export interface ServiceHealth {
  status: "healthy" | "degraded" | "unhealthy";
  latency: number;
  errorRate: number;
  lastCheck: string;
}

export interface PerformanceMetric {
  id: string;
  tenantId: string;
  timestamp: string;
  metric: string;
  value: number;
  unit: string;
  tags: Record<string, string>;
}

export interface Trace {
  id: string;
  tenantId: string;
  startTime: string;
  endTime: string;
  duration: number;
  operation: string;
  status: "success" | "failure";
  spans: Span[];
  tags: Record<string, unknown>;
  errorMessage?: string;
}

export interface Span {
  id: string;
  traceId: string;
  parentSpanId?: string;
  operation: string;
  startTime: string;
  endTime: string;
  duration: number;
  tags: Record<string, unknown>;
  events: SpanEvent[];
}

export interface SpanEvent {
  timestamp: string;
  name: string;
  attributes?: Record<string, unknown>;
}

export interface UsageMetrics {
  tenantId: string;
  period: { from: string; to: string };
  connectorCount: number;
  syncCount: number;
  eventCount: number;
  storageBytes: number;
  apiCallCount: number;
  costEstimate: number;
}

export interface SecurityEvent {
  id: string;
  tenantId: string;
  timestamp: string;
  eventType:
    | "authentication_failure"
    | "authorization_failure"
    | "data_access_anomaly"
    | "unusual_activity";
  severity: "low" | "medium" | "high" | "critical";
  userId?: string;
  resource?: string;
  details: Record<string, unknown>;
  status: "open" | "acknowledged" | "resolved";
}

export interface Alert {
  id: string;
  tenantId: string;
  type: "performance" | "availability" | "security" | "cost";
  severity: "warning" | "critical";
  message: string;
  condition: string;
  status: "active" | "resolved";
  createdAt: string;
  resolvedAt?: string;
}

export interface Dashboard {
  id: string;
  tenantId: string;
  name: string;
  widgets: DashboardWidget[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardWidget {
  id: string;
  type: "metric" | "chart" | "table" | "log";
  title: string;
  query: string;
  refresh: number; // seconds
}

export class ObservabilityClient extends ServiceClient {
  /**
   * Get system health
   */
  async getSystemHealth(): Promise<SystemHealth> {
    return this.get<SystemHealth>("/observability/health");
  }

  /**
   * Get service health
   */
  async getServiceHealth(serviceName: string): Promise<ServiceHealth> {
    return this.get<ServiceHealth>(`/observability/health/${serviceName}`);
  }

  /**
   * Get performance metrics
   */
  async getMetrics(
    tenantIdOrMetric: string,
    filters?: {
      metric?: string;
      startTime?: string;
      endTime?: string;
    },
    page = 1,
    limit = 100
  ): Promise<PaginatedResponse<PerformanceMetric>> {
    const tenantId = filters?.metric ? tenantIdOrMetric : "default";
    const metric = filters?.metric || (filters ? undefined : tenantIdOrMetric);
    const query = new URLSearchParams({
      tenantId,
      page: String(page),
      limit: String(limit),
      ...(metric && { metric }),
      ...Object.fromEntries(Object.entries(filters || {}).map(([k, v]) => [k, String(v)])),
    });
    return this.get<PaginatedResponse<PerformanceMetric>>(`/observability/metrics?${query}`);
  }

  /**
   * Get specific metric
   */
  async getMetric(metricId: string): Promise<PerformanceMetric> {
    return this.get<PerformanceMetric>(`/observability/metrics/${metricId}`);
  }

  /**
   * Get traces
   */
  async getTraces(
    tenantId: string,
    filters?: {
      operation?: string;
      status?: string;
      startTime?: string;
      endTime?: string;
    },
    page = 1,
    limit = 50
  ): Promise<PaginatedResponse<Trace>> {
    const query = new URLSearchParams({
      tenantId,
      page: String(page),
      limit: String(limit),
      ...Object.fromEntries(Object.entries(filters || {}).map(([k, v]) => [k, String(v)])),
    });
    return this.get<PaginatedResponse<Trace>>(`/observability/traces?${query}`);
  }

  /**
   * Get specific trace
   */
  async getTrace(traceId: string): Promise<Trace> {
    return this.get<Trace>(`/observability/traces/${traceId}`);
  }

  /**
   * Get usage metrics
   */
  async getUsageMetrics(tenantId: string, from: string, to: string): Promise<UsageMetrics> {
    return this.get<UsageMetrics>(
      `/observability/usage?tenantId=${tenantId}&from=${from}&to=${to}`
    );
  }

  /**
   * Get security events
   */
  async getSecurityEvents(
    tenantId = "default",
    filters?: {
      eventType?: string;
      severity?: string;
      status?: string;
    },
    page = 1,
    limit = 50
  ): Promise<PaginatedResponse<SecurityEvent>> {
    const query = new URLSearchParams({
      tenantId,
      page: String(page),
      limit: String(limit),
      ...Object.fromEntries(Object.entries(filters || {}).map(([k, v]) => [k, String(v)])),
    });
    return this.get<PaginatedResponse<SecurityEvent>>(`/observability/security?${query}`);
  }

  /**
   * Acknowledge security event
   */
  async acknowledgeSecurityEvent(eventId: string): Promise<SecurityEvent> {
    return this.patch<SecurityEvent>(`/observability/security/${eventId}`, {
      status: "acknowledged",
    });
  }

  /**
   * Get active alerts
   */
  async getAlerts(tenantId: string, status = "active"): Promise<Alert[]> {
    return this.get<Alert[]>(`/observability/alerts?tenantId=${tenantId}&status=${status}`);
  }

  /**
   * Create alert
   */
  async createAlert(input: Omit<Alert, "id" | "status" | "createdAt">): Promise<Alert> {
    return this.post<Alert>("/observability/alerts", input);
  }

  /**
   * Resolve alert
   */
  async resolveAlert(alertId: string): Promise<Alert> {
    return this.patch<Alert>(`/observability/alerts/${alertId}`, { status: "resolved" });
  }

  /**
   * List dashboards
   */
  async listDashboards(tenantId: string): Promise<Dashboard[]> {
    return this.get<Dashboard[]>(`/observability/dashboards?tenantId=${tenantId}`);
  }

  /**
   * Create dashboard
   */
  async createDashboard(
    input: Omit<Dashboard, "id" | "createdAt" | "updatedAt">
  ): Promise<Dashboard> {
    return this.post<Dashboard>("/observability/dashboards", input);
  }

  /**
   * Update dashboard
   */
  async updateDashboard(dashboardId: string, input: Partial<Dashboard>): Promise<Dashboard> {
    return this.patch<Dashboard>(`/observability/dashboards/${dashboardId}`, input);
  }
}

export const observabilityClient = new ObservabilityClient();
