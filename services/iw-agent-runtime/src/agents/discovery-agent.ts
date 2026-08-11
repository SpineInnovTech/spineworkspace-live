import { Agent, callable } from "agents";
import type { Env } from "../types";

interface DiscoveredCapability {
  id: string;
  name: string;
  kind: "connector" | "mcp" | "plugin" | "tool";
  provider?: string;
  installed: boolean;
  installedAt?: string;
}

interface DiscoveryState {
  tenant_id: string;
  last_scan_at?: string;
  capabilities: DiscoveredCapability[];
  suggestions: string[];
  updated_at: string;
}

/**
 * Discovery Agent
 * Continuously scans the IntegrateWise marketplace, MCP registry and connected
 * providers to surface capabilities that are available, installed or recommended
 * for the current tenant. Emits findings as memory signals but never writes
 * canonical truth directly.
 */
export class DiscoveryAgent extends Agent<Env, DiscoveryState> {
  initialState: DiscoveryState = {
    tenant_id: "iw-customer-zero",
    capabilities: [],
    suggestions: [],
    updated_at: new Date().toISOString(),
  };

  async onStart() {
    this.sql`
      CREATE TABLE IF NOT EXISTS discovery_scans (
        id TEXT PRIMARY KEY,
        tenant_id TEXT,
        source TEXT,
        capability_count INTEGER,
        created_at TEXT
      )
    `;
    // Discovery sweep every 15 minutes (operational, not long-running)
    await this.scheduleEvery(900, "scan", { kind: "scheduled" });
  }

  @callable()
  async init(tenantId: string) {
    this.setState({
      ...this.state,
      tenant_id: tenantId,
      updated_at: new Date().toISOString(),
    });
  }

  /** Scan the marketplace and connected systems for capabilities. */
  @callable()
  async scan(payload?: { source?: string }) {
    const tenantId = this.state.tenant_id || this.env.DEFAULT_TENANT_ID;
    const scanId = crypto.randomUUID();
    const now = new Date().toISOString();

    // Prefer real marketplace data from the workflow service; fall back to empty.
    let discovered: DiscoveredCapability[] = [];
    try {
      if (this.env.PIPELINE) {
        const res = await this.env.PIPELINE.fetch(
          new Request(
            `http://internal/api/v1/workspace/marketplace-items?tenant=${encodeURIComponent(tenantId)}`,
            {
              method: "GET",
              headers: { "x-tenant-id": tenantId },
            }
          )
        );
        if (res.ok) {
          const body: any = await res.json();
          discovered = (body.items || []).map((it: any) => ({
            id: String(it.id || crypto.randomUUID()),
            name: String(it.name || "Unnamed"),
            kind: String(it.kind || "connector") as DiscoveredCapability["kind"],
            provider: it.provider,
            installed: Boolean(it.installed),
            installedAt: it.installedAt,
          }));
        }
      }
    } catch (err: any) {
      console.error("[DiscoveryAgent] scan failed:", err.message);
    }

    this.sql`
      INSERT INTO discovery_scans (id, tenant_id, source, capability_count, created_at)
      VALUES (${scanId}, ${tenantId}, ${payload?.source || "auto"}, ${discovered.length}, ${now})
    `;

    this.setState({
      ...this.state,
      last_scan_at: now,
      capabilities: discovered,
      suggestions: this.generateSuggestions(discovered),
      updated_at: now,
    });

    return { scanId, capabilities: discovered, timestamp: now };
  }

  @callable()
  async search(query: string) {
    const q = query.toLowerCase();
    const hits = this.state.capabilities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || (c.provider && c.provider.toLowerCase().includes(q))
    );
    return { query, hits };
  }

  @callable()
  async getSummary() {
    return {
      tenant_id: this.state.tenant_id,
      last_scan_at: this.state.last_scan_at,
      total: this.state.capabilities.length,
      installed: this.state.capabilities.filter((c) => c.installed).length,
      suggestions: this.state.suggestions.slice(0, 5),
    };
  }

  private generateSuggestions(capabilities: DiscoveredCapability[]): string[] {
    const uninstalled = capabilities.filter((c) => !c.installed);
    return uninstalled
      .slice(0, 3)
      .map((c) => `Install ${c.name} (${c.kind}) to unlock more capabilities.`);
  }
}
