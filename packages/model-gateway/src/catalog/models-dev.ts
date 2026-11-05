import type { ModelRoute } from "@spineworkspace/contracts/infrastructure";
import type {
  CatalogDataHandling,
  CatalogLifecycle,
  CatalogModel,
  CatalogModelFacts,
  CatalogPricing,
  CatalogProvider,
  CatalogProvenance,
} from "./types";

export const MODELS_DEV_API_URL = "https://models.dev/api.json";

const UNKNOWN_DATA_HANDLING: CatalogDataHandling = {
  allowedClassifications: [],
  source: "unknown",
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

const str = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

const num = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;

const strings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((v): v is string => typeof v === "string" && Boolean(v.trim())).map((v) => v.trim())
    : [];

function lifecycleOf(value: unknown): CatalogLifecycle {
  switch (str(value)) {
    case "alpha":
      return "alpha";
    case "beta":
      return "beta";
    case "deprecated":
      return "deprecated";
    case undefined:
      return "active";
    default:
      return "unknown";
  }
}

function pricingOf(value: unknown): CatalogPricing | undefined {
  if (!isRecord(value)) return undefined;
  const pricing: CatalogPricing = {
    inputPerMillion: num(value.input),
    outputPerMillion: num(value.output),
    cacheReadPerMillion: num(value.cache_read),
    cacheWritePerMillion: num(value.cache_write),
    currency: "USD",
  };
  const known = [
    pricing.inputPerMillion,
    pricing.outputPerMillion,
    pricing.cacheReadPerMillion,
    pricing.cacheWritePerMillion,
  ].some((v) => v !== undefined);
  return known ? pricing : undefined;
}

function capabilitiesOf(model: Record<string, unknown>, inputModalities: string[]): string[] {
  const capabilities = ["chat"];
  if (model.tool_call === true) capabilities.push("tools");
  if (model.reasoning === true) capabilities.push("reasoning");
  if (model.structured_output === true) capabilities.push("structured_output");
  if (inputModalities.includes("image") || inputModalities.includes("vision")) capabilities.push("vision");
  if (inputModalities.includes("audio")) capabilities.push("audio");
  if (inputModalities.includes("video")) capabilities.push("video");
  if (inputModalities.includes("pdf")) capabilities.push("pdf");
  return capabilities;
}

export interface ParsedModelsDev {
  providers: CatalogProvider[];
  models: CatalogModel[];
}

/**
 * Narrow the untyped Models.dev `api.json` payload. Never throws; malformed providers and
 * models are skipped. Nothing is invented: fields the payload omits stay undefined.
 */
export function parseModelsDevPayload(
  raw: unknown,
  observedAt: string,
  sourceUrl: string = MODELS_DEV_API_URL
): ParsedModelsDev {
  const providers: CatalogProvider[] = [];
  const models: CatalogModel[] = [];
  if (!isRecord(raw)) return { providers, models };

  const provenance: CatalogProvenance = { source: "models.dev", observedAt, sourceUrl };

  for (const [providerKey, rawProvider] of Object.entries(raw)) {
    if (!isRecord(rawProvider)) continue;
    const providerId = str(rawProvider.id) ?? providerKey;
    const rawModels = isRecord(rawProvider.models) ? rawProvider.models : {};
    let modelCount = 0;

    for (const [modelKey, rawModel] of Object.entries(rawModels)) {
      if (!isRecord(rawModel)) continue;
      const modelId = str(rawModel.id) ?? modelKey;
      const modalities = isRecord(rawModel.modalities) ? rawModel.modalities : {};
      const inputModalities = strings(modalities.input);
      const limit = isRecord(rawModel.limit) ? rawModel.limit : {};

      models.push({
        kind: "catalog_model",
        availability: "catalogue_only",
        canonicalId: `${providerId}/${modelId}`,
        providerId,
        modelKey,
        modelId,
        displayName: str(rawModel.name) ?? modelId,
        family: str(rawModel.family),
        capabilities: capabilitiesOf(rawModel, inputModalities),
        inputModalities: inputModalities.length ? inputModalities : ["text"],
        outputModalities: strings(modalities.output).length ? strings(modalities.output) : ["text"],
        limits: {
          contextWindow: num(limit.context),
          maxInputTokens: num(limit.input),
          maxOutputTokens: num(limit.output),
        },
        pricing: pricingOf(rawModel.cost),
        openWeights: typeof rawModel.open_weights === "boolean" ? rawModel.open_weights : undefined,
        knowledgeCutoff: str(rawModel.knowledge),
        releaseDate: str(rawModel.release_date),
        lastUpdated: str(rawModel.last_updated),
        lifecycle: lifecycleOf(rawModel.status),
        dataHandling: UNKNOWN_DATA_HANDLING,
        provenance,
      });
      modelCount += 1;
    }

    providers.push({
      kind: "catalog_provider",
      availability: "catalogue_only",
      providerId,
      displayName: str(rawProvider.name) ?? providerId,
      npmPackage: str(rawProvider.npm),
      documentedApiUrl: str(rawProvider.api),
      credentialEnvVarNames: strings(rawProvider.env),
      docsUrl: str(rawProvider.doc),
      modelCount,
      provenance,
    });
  }

  return { providers, models };
}

export type ModelsDevFetchResult =
  | { state: "loaded"; payload: unknown; observedAt: string }
  | { state: "unavailable"; reason: string; observedAt: string };

export interface ModelsDevFetchOptions {
  url?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  now?: () => Date;
}

/** Fetch the catalog. Failure is returned, never thrown or replaced by a fabricated catalog. */
export async function fetchModelsDevPayload(options: ModelsDevFetchOptions = {}): Promise<ModelsDevFetchResult> {
  const { url = MODELS_DEV_API_URL, fetchImpl = fetch, timeoutMs = 10_000, now = () => new Date() } = options;
  const observedAt = now().toISOString();
  try {
    const response = await fetchImpl(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
      return { state: "unavailable", reason: `models.dev responded ${response.status}`, observedAt };
    }
    return { state: "loaded", payload: await response.json(), observedAt };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { state: "unavailable", reason: `models.dev fetch failed: ${message}`, observedAt };
  }
}

/** Heuristic bucket kept for ModelRoute.tier_class compatibility. Unknown inputs yield undefined. */
export function deriveTierClass(model: CatalogModel): ModelRoute["tier_class"] | undefined {
  const { inputPerMillion, outputPerMillion } = model.pricing ?? {};
  if (inputPerMillion === 0 && outputPerMillion === 0) return "free";
  if (model.capabilities.includes("reasoning")) return "frontier";
  const context = model.limits.contextWindow;
  if (context === undefined) return undefined;
  return context > 64_000 ? "balanced" : "fast";
}

export function toModelFacts(model: CatalogModel): CatalogModelFacts {
  const { pricing } = model;
  return {
    providerId: model.providerId,
    modelId: model.modelId,
    canonicalModelId: model.canonicalId,
    displayName: model.displayName,
    capabilities: [...model.capabilities],
    modalities: [...model.inputModalities],
    contextWindow: model.limits.contextWindow,
    maxOutputTokens: model.limits.maxOutputTokens,
    costBasis: pricing
      ? {
          inputPerMillion: pricing.inputPerMillion,
          outputPerMillion: pricing.outputPerMillion,
          currency: pricing.currency,
        }
      : undefined,
    tierClass: deriveTierClass(model),
    dataHandling: model.dataHandling,
    metadataSource: "models.dev",
  };
}
