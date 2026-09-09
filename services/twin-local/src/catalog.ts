/**
 * Dynamic Model Catalog — models.dev integration.
 * No static model lists. The catalog IS the source of truth.
 */

export interface CatalogModel {
  id: string;
  provider: string;
  modelId: string;
  contextWindow?: number;
  maxOutputTokens?: number;
  capabilities: Set<string>;
  raw: Record<string, unknown>;
}

export interface CatalogSnapshot {
  fetchedAt: number;
  modelCount: number;
  models: Map<string, CatalogModel>;
}

const CAPABILITY_PATTERNS: Record<string, RegExp[]> = {
  reasoning: [/reasoning/i, /thinking/i, /o[13]/i, /deepseek-r1/i],
  code: [/code/i, /coder/i, /codestral/i],
  vision: [/vision/i, /gpt-4o/i, /gemini/i],
  tool_calling: [/tool/i, /function/i],
  fast_reasoning: [/flash/i, /lite/i, /mini/i, /nano/i],
  long_context: [/(200|128|96|64)k/i],
  structured_output: [/json/i, /structured/i],
  conversation: [/chat/i, /instruct/i, /turbo/i],
};

function inferCapabilities(raw: Record<string, unknown>): Set<string> {
  const caps = new Set<string>();
  const id = String(raw.id || "");
  const explicit = raw.capabilities as Record<string, unknown> | undefined;
  if (explicit) {
    if (explicit.tool_calling) caps.add("tool_calling");
    if (explicit.reasoning) caps.add("reasoning");
    if (explicit.vision) caps.add("vision");
    if (explicit.thinking) caps.add("reasoning");
  }
  const inputMod = raw.input_modalities as string[] | undefined;
  if (inputMod?.includes("image")) caps.add("vision");
  for (const [cap, patterns] of Object.entries(CAPABILITY_PATTERNS)) {
    for (const pat of patterns) {
      if (pat.test(id)) { caps.add(cap); break; }
    }
  }
  if (caps.size > 0 && !caps.has("fast_reasoning")) caps.add("general_reasoning");
  return caps;
}

function parseModel(raw: Record<string, unknown>): CatalogModel {
  const id = String(raw.id || "");
  const parts = id.split("/");
  return {
    id,
    provider: parts.length > 1 ? parts[0] : "unknown",
    modelId: parts.length > 1 ? parts.slice(1).join("/") : id,
    contextWindow: Number(raw.context_length || 0) || undefined,
    maxOutputTokens: Number(raw.max_output_tokens || 0) || undefined,
    capabilities: inferCapabilities(raw),
    raw,
  };
}

export class DynamicCatalog {
  private snapshot: CatalogSnapshot | null = null;
  private fetchPromise: Promise<CatalogSnapshot> | null = null;
  private cachePath: string;
  private cacheTTL: number;

  constructor(opts?: { cachePath?: string; cacheTTL?: number }) {
    this.cachePath = opts?.cachePath || `${process.env.HOME}/.integratewise/models.dev.cache.json`;
    this.cacheTTL = opts?.cacheTTL || 3600;
  }

  async getCatalog(): Promise<CatalogSnapshot> {
    if (this.snapshot && Date.now() - this.snapshot.fetchedAt < this.cacheTTL * 1000) {
      return this.snapshot;
    }
    if (this.fetchPromise) return this.fetchPromise;
    this.fetchPromise = this.fetch();
    try { return await this.fetchPromise; }
    finally { this.fetchPromise = null; }
  }

  async findCandidates(requirements: {
    required: string[];
    preferred?: string[];
    provider?: string;
  }): Promise<CatalogModel[]> {
    const catalog = await this.getCatalog();
    const candidates: Array<{ model: CatalogModel; score: number }> = [];
    for (const model of catalog.models.values()) {
      if (requirements.provider && model.provider !== requirements.provider) continue;
      const missing = requirements.required.filter(c => !model.capabilities.has(c));
      if (missing.length > 0) continue;
      const preferred = requirements.preferred || [];
      const score = preferred.filter(c => model.capabilities.has(c)).length * 10
        + (model.capabilities.has("tool_calling") ? 5 : 0)
        + (model.capabilities.has("reasoning") ? 5 : 0);
      candidates.push({ model, score });
    }
    return candidates.sort((a, b) => b.score - a.score).map(c => c.model);
  }

  private async fetch(): Promise<CatalogSnapshot> {
    try {
      const resp = await fetch("https://models.dev/api.json", {
        headers: { "User-Agent": "integratewise-twin-local/1.0" },
        signal: AbortSignal.timeout(15000),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      // INV-06: models.dev returns an object keyed by provider, not an array
      const raw = (await resp.json()) as Record<string, Record<string, unknown>[]>;
      const models = new Map<string, CatalogModel>();
      for (const [provider, providerModels] of Object.entries(raw)) {
        if (!Array.isArray(providerModels)) continue;
        for (const modelRaw of providerModels) {
          const model = parseModel(modelRaw);
          models.set(model.id, model);
        }
      }
      this.snapshot = { fetchedAt: Date.now(), modelCount: models.size, models };
      this.writeCache();
      return this.snapshot;
    } catch {
      const cached = this.readCache();
      if (cached) return cached;
      throw new Error("Failed to fetch models.dev catalog and no cache available");
    }
  }

  private writeCache(): void {
    try {
      const fs = require("fs");
      const path = require("path");
      fs.mkdirSync(path.dirname(this.cachePath), { recursive: true });
      const serializable = {
        fetchedAt: this.snapshot!.fetchedAt,
        modelCount: this.snapshot!.modelCount,
        models: Object.fromEntries(
          Array.from(this.snapshot!.models.entries()).map(([k, v]) => [
            k, { ...v, capabilities: Array.from(v.capabilities) },
          ])
        ),
      };
      fs.writeFileSync(this.cachePath, JSON.stringify(serializable, null, 2));
    } catch { /* best effort */ }
  }

  private readCache(): CatalogSnapshot | null {
    try {
      const fs = require("fs");
      const raw = JSON.parse(fs.readFileSync(this.cachePath, "utf-8"));
      const models = new Map<string, CatalogModel>();
      for (const [k, v] of Object.entries(raw.models as Record<string, any>)) {
        models.set(k, { ...v, capabilities: new Set(v.capabilities) });
      }
      return { fetchedAt: raw.fetchedAt, modelCount: raw.modelCount, models };
    } catch { return null; }
  }
}
