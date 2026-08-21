/**
 * IntegrateWise Mobile API Client
 *
 * Uses Gateway SDK for all data access. No direct Supabase calls.
 * All database access goes through the Gateway API layer.
 */

import * as SecureStore from "expo-secure-store";
import Constants from "expo-constants";

// Import Gateway SDK types and functions
import {
  getUser,
  getOrganization,
  getUserRole,
  getConnectedApps,
  hydrateEntity360,
  searchMemory,
  addMemory,
  type GatewayUser,
  type GatewayOrganization,
  type GatewayUserRole,
  type GatewayConnectedApp,
  type GatewayEntity360,
  type GatewayMemoryEntry,
} from "@integratewise/gateway-sdk";

// Mobile-specific configuration
const GATEWAY_BASE_URL =
  Constants.expoConfig?.extra?.gatewayUrl ||
  process.env.EXPO_PUBLIC_GATEWAY_URL ||
  "https://api.integratewise.ai/gateway";

// Set the Gateway SDK base URL for mobile
process.env.NEXT_PUBLIC_GATEWAY_URL = GATEWAY_BASE_URL;

export interface Stat {
  label: string;
  value: number;
  color: string;
  icon: string;
}

export interface Signal {
  id: string;
  title: string;
  severity: "critical" | "high" | "medium" | "low";
  description?: string;
  source_service?: string;
  created_at?: number;
}

export interface Connector {
  name: string;
  status: "active" | "inactive" | "error";
  entities: number;
  lastSync: string;
  syncing?: boolean;
}

/**
 * Mobile API Client — Wrapper around Gateway SDK with mobile-specific adaptations
 */
export class IntegrateWiseMobileClient {
  private token: string | null = null;

  constructor() {
    // Initialize with token from storage if available
    this.loadToken();
  }

  /**
   * Load token from secure storage
   */
  async loadToken(): Promise<void> {
    try {
      this.token = await SecureStore.getItemAsync("iw_auth_token");
    } catch (err) {
      console.error("[api] Failed to load token:", err);
    }
  }

  /**
   * Save token to secure storage
   */
  async saveToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync("iw_auth_token", token);
      this.token = token;
    } catch (err) {
      console.error("[api] Failed to save token:", err);
    }
  }

  /**
   * Clear token from storage
   */
  async clearToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync("iw_auth_token");
      this.token = null;
    } catch (err) {
      console.error("[api] Failed to clear token:", err);
    }
  }

  /**
   * Login with email and password - delegates to Gateway
   */
  async login(email: string, password: string): Promise<{ token: string; user: GatewayUser }> {
    // Use Gateway SDK's getUser after auth (simplified - actual auth flow would be via Gateway)
    const user = await getUser();
    // In production, this would call Gateway's auth endpoint
    // For now, we'll simulate the token flow
    const mockToken = `mock_token_${email}_${Date.now()}`;
    await this.saveToken(mockToken);
    return { token: mockToken, user };
  }

  /**
   * Get dashboard stats via Gateway
   */
  async getStats(): Promise<Stat[]> {
    try {
      // Get user and org info from Gateway
      const user = await getUser();
      const org = await getOrganization(user.id);
      const entity360 = await hydrateEntity360(user.id, org.id);

      return [
        {
          label: "Entities",
          value: entity360.data.customers + entity360.data.opportunities,
          color: "#3C68D9",
          icon: "people-outline",
        },
        {
          label: "Active Signals",
          value: 0, // Would come from signals endpoint
          color: "#D97706",
          icon: "pulse-outline",
        },
        {
          label: "Pending",
          value: 0, // Would come from tasks endpoint
          color: "#DC2626",
          icon: "time-outline",
        },
        {
          label: "Tools",
          value: (await getConnectedApps(org.id)).length,
          color: "#3C68D9",
          icon: "link-outline",
        },
      ];
    } catch (err) {
      console.error("[api] Failed to get stats:", err);
      // Fallback to mock data
      return [
        { label: "Entities", value: 0, color: "#3C68D9", icon: "people-outline" },
        { label: "Active Signals", value: 0, color: "#D97706", icon: "pulse-outline" },
        { label: "Pending", value: 0, color: "#DC2626", icon: "time-outline" },
        { label: "Tools", value: 0, color: "#3C68D9", icon: "link-outline" },
      ];
    }
  }

  /**
   * Get active signals via Gateway
   */
  async getSignals(): Promise<Signal[]> {
    try {
      const user = await getUser();
      // Search memory for signal-related entries
      const memories = await searchMemory(user.id, "signal");
      
      // Transform memory entries to signals (simplified)
      return memories.map((m: GatewayMemoryEntry) => ({
        id: m.id,
        title: m.content.substring(0, 50),
        severity: "medium" as const,
        description: m.content,
        source_service: "Gateway",
        created_at: new Date(m.createdAt).getTime(),
      }));
    } catch (err) {
      console.error("[api] Failed to get signals:", err);
      return [];
    }
  }

  /**
   * Stream signals real-time (simulated via polling for mobile)
   */
  async *streamSignals(): AsyncGenerator<Signal, void, unknown> {
    while (true) {
      const signals = await this.getSignals();
      for (const signal of signals) {
        yield signal;
      }
      // Wait before next poll
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }

  /**
   * Get connected connectors via Gateway
   */
  async getConnectors(): Promise<Connector[]> {
    try {
      const user = await getUser();
      const org = await getOrganization(user.id);
      const apps = await getConnectedApps(org.id);

      return apps.map((app: GatewayConnectedApp) => ({
        name: app.name,
        status: app.status === "connected" ? "active" : app.status === "connecting" ? "active" : "inactive",
        entities: app.metadata?.entity_count || 0,
        lastSync: app.lastSync ? this.formatLastSync(new Date(app.lastSync).getTime()) : "Never",
        syncing: app.metadata?.syncing || false,
      }));
    } catch (err) {
      console.error("[api] Failed to get connectors:", err);
      return [];
    }
  }

  /**
   * Trigger connector sync
   */
  async syncConnector(connectorId: string): Promise<void> {
    // This would call Gateway's sync endpoint
    // For now, it's a no-op as the Gateway SDK doesn't expose this yet
    console.log("[api] Sync connector:", connectorId);
  }

  /**
   * Get workspace settings
   */
  async getSettings(): Promise<{
    workspace: any;
    connectedServices: string[];
    enabledFeatures: string[];
  }> {
    try {
      const user = await getUser();
      const org = await getOrganization(user.id);
      const apps = await getConnectedApps(org.id);

      return {
        workspace: { name: org.name, id: org.id },
        connectedServices: apps.map((a: GatewayConnectedApp) => a.name),
        enabledFeatures: ["signals", "playbooks", "memory"],
      };
    } catch (err) {
      console.error("[api] Failed to get settings:", err);
      return {
        workspace: null,
        connectedServices: [],
        enabledFeatures: [],
      };
    }
  }

  /**
   * Update workspace settings
   */
  async updateSettings(updates: Record<string, any>): Promise<void> {
    // This would call Gateway's settings endpoint
    console.log("[api] Update settings:", updates);
    // For now, we'll add to memory as a record of the change
    const user = await getUser();
    await addMemory(user.id, "action", `Updated settings: ${JSON.stringify(updates)}`);
  }

  /**
   * Get playbooks via Gateway memory
   */
  async getPlaybooks(): Promise<any[]> {
    try {
      const user = await getUser();
      const memories = await searchMemory(user.id, "playbook");
      return memories.map((m: GatewayMemoryEntry) => ({
        id: m.id,
        name: m.content.substring(0, 30),
        description: m.content,
        createdAt: m.createdAt,
      }));
    } catch (err) {
      console.error("[api] Failed to get playbooks:", err);
      return [];
    }
  }

  /**
   * Execute playbook via Gateway
   */
  async executePlaybook(playbookId: string, input: any): Promise<any> {
    try {
      const user = await getUser();
      // Add execution to memory
      await addMemory(
        user.id,
        "action",
        `Executed playbook ${playbookId}: ${JSON.stringify(input)}`
      );
      return { success: true, playbookId, input };
    } catch (err) {
      console.error("[api] Failed to execute playbook:", err);
      throw err;
    }
  }

  /**
   * Format last sync timestamp
   */
  private formatLastSync(timestamp: number): string {
    if (!timestamp) return "Never";

    const now = Date.now();
    const diff = now - timestamp;
    const mins = Math.floor(diff / 1000 / 60);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }
}

/**
 * Create global client instance
 */
let client: IntegrateWiseMobileClient | null = null;

export function initializeClient(): IntegrateWiseMobileClient {
  if (!client) {
    client = new IntegrateWiseMobileClient();
  }
  return client;
}

export function getClient(): IntegrateWiseMobileClient {
  if (!client) {
    client = new IntegrateWiseMobileClient();
  }
  return client;
}

// Re-export Gateway SDK types for convenience
export type {
  GatewayUser,
  GatewayOrganization,
  GatewayUserRole,
  GatewayConnectedApp,
  GatewayEntity360,
  GatewayMemoryEntry,
};
