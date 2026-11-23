/**
 * Free-model routing — the Spine AI Model Control Plane's free-inference path
 * (ADR-2026-11-16-05 decisions 2 and 5).
 *
 * Only three kinds of endpoint are routable, and only for models proven free:
 * - openrouter: a model is free when its id ends in `:free` AND the live
 *   catalogue prices prompt, completion and request at zero. Each answer must
 *   also report the `:free` model and, when OpenRouter reports cost, zero cost.
 * - ollama: self-hosted inference at a configured base URL (no provider charge).
 * - openai-compatible: any other endpoint, only when its configuration declares
 *   it free and lists its models with their capabilities. Nothing is guessed.
 *
 * There is no paid fallback. When no free model can answer, the router throws
 * FreeModelError and the caller reports it.
 */

export type FreeEndpointKind = "openrouter" | "ollama" | "openai-compatible";

export interface DeclaredModel {
  id: string;
  contextLength: number;
  supportsTools: boolean;
}

export interface FreeEndpoint {
  id: string;
  kind: FreeEndpointKind;
  baseUrl: string;
  /** Server-side credential. Never returned by the router. */
  apiKey?: string;
  /** Required for openai-compatible endpoints: an explicit statement that use is free. */
  declaredFree?: boolean;
  /** Required for openai-compatible endpoints: the models and capabilities to route to. */
  models?: DeclaredModel[];
}

export interface FreeModel {
  endpointId: string;
  kind: FreeEndpointKind;
  model: string;
  contextLength: number;
  supportsTools: boolean;
}

export interface ToolDefinition {
  type: "function";
  function: { name: string; description?: string; parameters: Record<string, unknown> };
}

export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  name?: string;
}

export interface ToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

export interface FreeChatRequest {
  messages: ChatMessage[];
  tools?: ToolDefinition[];
  /** Model ids to try first, in order. Each must still be free. */
  preferredModels?: string[];
  maxOutputTokens?: number;
  /** Total model calls allowed across candidates. Default 3, maximum 6. */
  retryBudget?: number;
  temperature?: number;
}

export interface FreeChatAttempt {
  endpointId: string;
  model: string;
  outcome: "answered" | "rate_limited" | "provider_error" | "not_free" | "invalid_response";
  status?: number;
  durationMs: number;
}

export interface FreeChatResult {
  endpointId: string;
  model: string;
  message: { role: "assistant"; content: string | null; tool_calls?: ToolCall[] };
  usage: { promptTokens: number; completionTokens: number; totalTokens: number };
  /** Always zero: only free models are called. Reported for the usage record. */
  costUsd: 0;
  attempts: FreeChatAttempt[];
}

export type FreeModelErrorCode =
  | "no_endpoint"
  | "not_free"
  | "no_free_model"
  | "context_exceeded"
  | "tools_unsupported"
  | "retry_budget_exhausted"
  | "catalog_unavailable";

export class FreeModelError extends Error {
  constructor(
    readonly code: FreeModelErrorCode,
    message: string,
    readonly attempts: FreeChatAttempt[] = []
  ) {
    super(message);
    this.name = "FreeModelError";
  }
}

type Fetch = typeof fetch;

const zero = (value: unknown) => value === undefined || value === null || Number(value) === 0;
const trimSlash = (url: string) => url.replace(/\/+$/, "");

/** Rough token estimate (four characters per token) used only to rule out models whose window is too small. */
export function estimateTokens(request: FreeChatRequest): number {
  const text = JSON.stringify(request.messages) + JSON.stringify(request.tools ?? []);
  return Math.ceil(text.length / 4) + (request.maxOutputTokens ?? 1024);
}

async function getJson(fetchImpl: Fetch, url: string, init?: RequestInit): Promise<any> {
  const response = await fetchImpl(url, { ...init, signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`catalog_http_${response.status}`);
  return response.json();
}

async function openRouterModels(endpoint: FreeEndpoint, fetchImpl: Fetch): Promise<FreeModel[]> {
  const body = await getJson(fetchImpl, `${trimSlash(endpoint.baseUrl)}/models`);
  const items: any[] = Array.isArray(body?.data) ? body.data : [];
  return items
    .filter(
      (item) =>
        typeof item?.id === "string" &&
        item.id.endsWith(":free") &&
        item.pricing &&
        zero(item.pricing.prompt) &&
        zero(item.pricing.completion) &&
        zero(item.pricing.request)
    )
    .map((item) => ({
      endpointId: endpoint.id,
      kind: "openrouter" as const,
      model: item.id as string,
      contextLength: Number(item.context_length) || 0,
      supportsTools:
        Array.isArray(item.supported_parameters) && item.supported_parameters.includes("tools"),
    }));
}

async function ollamaModels(endpoint: FreeEndpoint, fetchImpl: Fetch): Promise<FreeModel[]> {
  const base = trimSlash(endpoint.baseUrl);
  const tags = await getJson(fetchImpl, `${base}/api/tags`);
  const names: string[] = (Array.isArray(tags?.models) ? tags.models : [])
    .map((item: any) => item?.name)
    .filter((name: unknown): name is string => typeof name === "string");
  return Promise.all(
    names.map(async (name) => {
      const info = await getJson(fetchImpl, `${base}/api/show`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ model: name }),
      }).catch(() => ({}));
      const contextKey = Object.keys(info?.model_info ?? {}).find((key) =>
        key.endsWith(".context_length")
      );
      return {
        endpointId: endpoint.id,
        kind: "ollama" as const,
        model: name,
        contextLength: contextKey ? Number(info.model_info[contextKey]) || 0 : 0,
        supportsTools: Array.isArray(info?.capabilities) && info.capabilities.includes("tools"),
      };
    })
  );
}

function declaredModels(endpoint: FreeEndpoint): FreeModel[] {
  if (endpoint.declaredFree !== true || !endpoint.models?.length)
    throw new FreeModelError(
      "not_free",
      `Endpoint ${endpoint.id} must declare that it is free and list its models before it can be routed`
    );
  return endpoint.models.map((model) => ({
    endpointId: endpoint.id,
    kind: "openai-compatible" as const,
    model: model.id,
    contextLength: model.contextLength,
    supportsTools: model.supportsTools,
  }));
}

function chatUrl(endpoint: FreeEndpoint): string {
  const base = trimSlash(endpoint.baseUrl);
  return endpoint.kind === "ollama" ? `${base}/v1/chat/completions` : `${base}/chat/completions`;
}

export class FreeModelRouter {
  private catalog: Promise<FreeModel[]> | null = null;

  constructor(
    private readonly endpoints: FreeEndpoint[],
    private readonly fetchImpl: Fetch = (input, init) => fetch(input, init)
  ) {}

  /** Every routable free model across configured endpoints. Endpoints that fail discovery are skipped. */
  models(): Promise<FreeModel[]> {
    if (!this.catalog) {
      this.catalog = (async () => {
        if (this.endpoints.length === 0)
          throw new FreeModelError("no_endpoint", "No free-model endpoint is configured");
        const lists = await Promise.all(
          this.endpoints.map(async (endpoint) => {
            if (endpoint.kind === "openai-compatible") return declaredModels(endpoint);
            try {
              return endpoint.kind === "openrouter"
                ? await openRouterModels(endpoint, this.fetchImpl)
                : await ollamaModels(endpoint, this.fetchImpl);
            } catch {
              return [];
            }
          })
        );
        return lists.flat();
      })();
      this.catalog.catch(() => {
        this.catalog = null;
      });
    }
    return this.catalog;
  }

  /** Free models able to serve this request, preferred models first. */
  async candidates(request: FreeChatRequest): Promise<FreeModel[]> {
    const all = await this.models();
    if (all.length === 0)
      throw new FreeModelError(
        "no_free_model",
        "No free model is available on any configured endpoint"
      );
    const needsTools = (request.tools?.length ?? 0) > 0;
    const withTools = needsTools ? all.filter((model) => model.supportsTools) : all;
    if (withTools.length === 0)
      throw new FreeModelError("tools_unsupported", "No free model supports tool calling");
    const needed = estimateTokens(request);
    const fitting = withTools.filter(
      (model) => model.contextLength === 0 || model.contextLength >= needed
    );
    if (fitting.length === 0)
      throw new FreeModelError(
        "context_exceeded",
        `No free model has a context window of ${needed} tokens`
      );
    const preferred = request.preferredModels ?? [];
    const rank = (model: FreeModel) => {
      const index = preferred.indexOf(model.model);
      return index === -1 ? preferred.length : index;
    };
    return [...fitting].sort((a, b) => rank(a) - rank(b) || b.contextLength - a.contextLength);
  }

  async chat(request: FreeChatRequest): Promise<FreeChatResult> {
    const candidates = await this.candidates(request);
    const budget = Math.min(Math.max(request.retryBudget ?? 3, 1), 6);
    const attempts: FreeChatAttempt[] = [];

    for (let index = 0; index < budget && index < candidates.length * 2; index += 1) {
      const candidate = candidates[index % candidates.length];
      const endpoint = this.endpoints.find((item) => item.id === candidate.endpointId)!;
      const started = Date.now();
      const record = (outcome: FreeChatAttempt["outcome"], status?: number) =>
        attempts.push({
          endpointId: endpoint.id,
          model: candidate.model,
          outcome,
          status,
          durationMs: Date.now() - started,
        });
      let response: Response;
      try {
        response = await this.fetchImpl(chatUrl(endpoint), {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(endpoint.apiKey ? { authorization: `Bearer ${endpoint.apiKey}` } : {}),
          },
          body: JSON.stringify({
            model: candidate.model,
            messages: request.messages,
            ...(request.tools?.length ? { tools: request.tools } : {}),
            ...(request.maxOutputTokens ? { max_tokens: request.maxOutputTokens } : {}),
            ...(request.temperature !== undefined ? { temperature: request.temperature } : {}),
            ...(endpoint.kind === "openrouter" ? { usage: { include: true } } : {}),
          }),
          signal: AbortSignal.timeout(120_000),
        });
      } catch {
        record("provider_error");
        continue;
      }
      if (!response.ok) {
        record(response.status === 429 ? "rate_limited" : "provider_error", response.status);
        continue;
      }
      const body: any = await response.json().catch(() => null);
      const choice = body?.choices?.[0]?.message;
      if (!choice || (typeof choice.content !== "string" && !Array.isArray(choice.tool_calls))) {
        record("invalid_response", response.status);
        continue;
      }
      // A free request must be served free. Anything else is refused, not used.
      if (
        endpoint.kind === "openrouter" &&
        ((typeof body.model === "string" &&
          !body.model.endsWith(":free") &&
          body.model !== candidate.model.replace(/:free$/, "")) ||
          (body.usage?.cost !== undefined && Number(body.usage.cost) !== 0))
      ) {
        record("not_free", response.status);
        throw new FreeModelError(
          "not_free",
          `${candidate.model} was not served free; its answer was discarded`,
          attempts
        );
      }
      record("answered", response.status);
      const promptTokens = Number(body.usage?.prompt_tokens) || 0;
      const completionTokens = Number(body.usage?.completion_tokens) || 0;
      return {
        endpointId: endpoint.id,
        model: candidate.model,
        message: {
          role: "assistant",
          content: typeof choice.content === "string" ? choice.content : null,
          ...(Array.isArray(choice.tool_calls) && choice.tool_calls.length
            ? { tool_calls: choice.tool_calls }
            : {}),
        },
        usage: {
          promptTokens,
          completionTokens,
          totalTokens: Number(body.usage?.total_tokens) || promptTokens + completionTokens,
        },
        costUsd: 0,
        attempts,
      };
    }
    throw new FreeModelError(
      "retry_budget_exhausted",
      `No free model answered within ${budget} attempt(s)`,
      attempts
    );
  }
}
