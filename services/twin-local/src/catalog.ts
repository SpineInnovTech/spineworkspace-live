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

function hasTruthy(value: unknown): boolean {
  return value === true || value === "true" || value === 1 || value === "1";
}

function getContextWindow(raw: Record<string, unknown>): number | undefined {
  const limit = raw.limit as Record<string, unknown> | undefined;
  const explicit = Number(limit?.context ?? limit?.context_window ?? raw.context_length ?? raw.context_window ?? 0);
  return explicit > 0 ? explicit : undefined;
}

function inferCapabilities(raw: Record<string, unknown>): Set<string> {
  const caps = new Set<string>();
  const id = String(raw.id || "");
  const capabilities = raw.capabilities as Record<string, unknown> | undefined;

  if (capabilities && typeof capabilities === "object") {
    if (hasTruthy(capabilities.tool_calling) || hasTruthy(capabilities.tool_use) || hasTruthy(capabilities.tools)) {
      caps.add("tool_calling");
    }
    if (hasTruthy(capabilities.reasoning) || hasTruthy(capabilities.thinking)) {
      caps.add("reasoning");
    }
    if (hasTruthy(capabilities.structured_output) || hasTruthy(capabilities.structuredOutput)) {
      caps.add("structured_output");
    }
    if (hasTruthy(capabilities.vision) || hasTruthy(capabilities.image)) {
      caps.add("vision");
    }
    if (hasTruthy(capabilities.attachment)) {
      caps.add("attachment");
    }
    if (hasTruthy(capabilities.stream)) {
      caps.add("streaming");
    }
    if (hasTruthy(capabilities.long_context)) {
      caps.add("long_context");
    }
  }

  const inputMod = Array.isArray(raw.input_modalities) ? raw.input_modalities : Array.isArray((raw.modalities as Record<string, unknown> | undefined)?.input) ? (raw.modalities as Record<string, unknown>).input as string[] : [];
  const outputMod = Array.isArray(raw.output_modalities) ? raw.output_modalities : Array.isArray((raw.modalities as Record<string, unknown> | undefined)?.output) ? (raw.modalities as Record<string, unknown>).output as string[] : [];

  if (inputMod.includes("image") || outputMod.includes("image")) caps.add("vision");
  if (inputMod.includes("text") && outputMod.includes("text")) caps.add("conversation");

  const contextWindow = getContextWindow(raw);
  if (contextWindow && contextWindow >= 128000) caps.add("long_context");

  for (const [cap, patterns] of Object.entries(CAPABILITY_PATTERNS)) {
    for (const pat of patterns) {
      if (pat.test(id)) {
        caps.add(cap);
        break;
      }
    }
  }

  if (caps.size > 0 && !caps.has("fast_reasoning")) caps.add("general_reasoning");
  return caps;
}

function parseModel(raw: Record<string, unknown>): CatalogModel {
  const id = String(raw.id || "");
  const parts = id.split("/");
  const provider = typeof raw.provider === "string" && raw.provider.length > 0 ? raw.provider : parts.length > 1 ? parts[0] : "unknown";
  return {
    id,
    provider,
    modelId: parts.length > 1 ? parts.slice(1).join("/") : id,
    contextWindow: getContextWindow(raw),
    maxOutputTokens: Number(raw.max_output_tokens ?? (raw.limit as Record<string, unknown> | undefined)?.output ?? 0) || undefined,
    capabilities: inferCapabilities(raw),
    raw,
  };
}

function flattenProviderModels(raw: Record<string, unknown>): Record<string, unknown>[] {
  const entries: Record<string, unknown>[] = [];
  for (const value of Object.values(raw)) {
    if (Array.isArray(value)) {
      entries.push(...value.filter((item): item is Record<string, unknown> => !!item && typeof item === "object" && "id" in item));
      continue;
    }
    if (value && typeof value === "object") {
      const record = value as Record<string, unknown>;
      if (Array.isArray(record.models)) {
        entries.push(...record.models.filter((item): item is Record<string, unknown> => !!item && typeof item === "object" && "id" in item));
        continue;
      }
      for (const nested of Object.values(record)) {
        if (nested && typeof nested === "object" && "id" in nested) {
          entries.push(nested as Record<string, unknown>);
        }
      }
    }
  }
  return entries;
}

export class DynamicCatalog {
  private snapshot: CatalogSnapshot | null = null;
  private fetchPromise: Promise<CatalogSnapshot> | null = null;
  private cachePath: string;
  private cacheTTL: number;

  constructor(opts?: { cachePath?: string; cacheTTL?: number }) {
    this.cachePath = opts?.cachePath || `${process.env.HOME}/.spineworkspace/models.dev.cache.json`;
    this.cacheTTL = opts?.cacheTTL || 3600;
  }

  async getCatalog(): Promise<CatalogSnapshot> {
    if (this.snapshot && Date.now() - this.snapshot.fetchedAt < this.cacheTTL * 1000) {
      return this.snapshot;
    }
    if (this.fetchPromise) return this.fetchPromise;
    this.fetchPromise = this.fetch();
    try {
      return await this.fetchPromise;
    } finally {
      this.fetchPromise = null;
    }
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
      const missing = requirements.required.filter((c) => !model.capabilities.has(c));
      if (missing.length > 0) continue;
      const preferred = requirements.preferred || [];
      const score =
        preferred.filter((c) => model.capabilities.has(c)).length * 10 +
        (model.capabilities.has("tool_calling") ? 5 : 0) +
        (model.capabilities.has("reasoning") ? 5 : 0);
      candidates.push({ model, score });
    }
    return candidates.sort((a, b) => b.score - a.score).map((c) => c.model);
  }

  private async fetch(): Promise<CatalogSnapshot> {
    try {
      const resp = await fetch("https://models.dev/api.json", {
        headers: { "User-Agent": "spineworkspace-twin-local/1.0" },
        signal: AbortSignal.timeout(15000),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const raw = (await resp.json()) as Record<string, unknown> | Record<string, unknown>[];
      const modelRows = Array.isArray(raw) ? raw.filter((item): item is Record<string, unknown> => !!item && typeof item === "object" && "id" in item) : flattenProviderModels(raw);
      const models = new Map<string, CatalogModel>();
      for (const modelRaw of modelRows) {
        const model = parseModel(modelRaw);
        if (model.id) models.set(model.id, model);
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
            k,
            { ...v, capabilities: Array.from(v.capabilities) },
          ])
        ),
      };
      fs.writeFileSync(this.cachePath, JSON.stringify(serializable, null, 2));
    } catch {
      /* best effort */
    }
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
    } catch {
      return null;
    }
  }
}
