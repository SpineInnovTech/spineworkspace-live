import { NextResponse } from "next/server";
import { resolveActor } from "@/lib/server/session";
import { upsertConnection } from "@/lib/server/store";
import {
  convertStandardProviderCatalog,
  convertOpenRouterCatalog,
  type ModelRoute,
  type ModelDriverType,
} from "@spineworkspace/model-gateway";

export interface ProviderConnectRequestBody {
  provider_id: string;
  api_key: string;
  base_url?: string;
  custom_models?: Array<{
    id: string;
    name?: string;
    context_length?: number;
    modalities?: string[];
    capabilities?: string[];
  }>;
}

const SUPPORTED_DIRECT_PROVIDERS = new Set([
  "openai",
  "anthropic",
  "google",
  "openrouter",
  "deepseek",
  "groq",
  "xai",
  "togetherai",
  "fireworks",
  "cerebras",
  "mistral",
  "cohere",
  "litellm",
  "custom",
]);

function inferDriverType(providerId: string): ModelDriverType {
  if (providerId === "anthropic") return "anthropic";
  if (providerId === "google") return "google";
  if (providerId === "openai") return "openai";
  return "openai-compatible";
}

export async function POST(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (actor.profile === "guest") {
    return NextResponse.json(
      { error: "Guest profile cannot configure inference providers" },
      { status: 403 }
    );
  }

  let body: ProviderConnectRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const providerId = (body.provider_id || "").toLowerCase().trim();
  const apiKey = (body.api_key || "").trim();

  if (!providerId || !SUPPORTED_DIRECT_PROVIDERS.has(providerId)) {
    return NextResponse.json(
      {
        error: `Unsupported inference provider: "${providerId}". Supported providers: ${Array.from(
          SUPPORTED_DIRECT_PROVIDERS
        ).join(", ")}`,
      },
      { status: 400 }
    );
  }

  if (!apiKey || apiKey.length < 8) {
    return NextResponse.json(
      { error: "A valid non-empty API key is required" },
      { status: 400 }
    );
  }

  const driverType = inferDriverType(providerId);
  const tenantId = actor.tenantId;
  const credentialRef = `managed:tenant:${tenantId}:provider:${providerId}`;

  // Build discovered model routes from the provider catalog
  let routes: ModelRoute[] = [];

  if (providerId === "openrouter" && body.custom_models) {
    routes = convertOpenRouterCatalog(body.custom_models as any, {
      tenantId,
      workspaceId: "default",
      connectionId: credentialRef,
      baseUrl: body.base_url || "https://openrouter.ai/api/v1",
    });
  } else if (body.custom_models && body.custom_models.length > 0) {
    routes = convertStandardProviderCatalog(
      providerId,
      driverType,
      body.custom_models.map((m) => ({
        id: m.id,
        name: m.name || m.id,
        context_window: m.context_length || 128_000,
        modalities: m.modalities || ["text"],
        capabilities: m.capabilities || ["chat", "coding", "reasoning"],
      })),
      {
        tenantId,
        workspaceId: "default",
        connectionId: credentialRef,
        baseUrl: body.base_url,
      }
    );
  } else {
    // Generate standard recognized model routes for known direct providers
    const standardSeeds: Record<string, Array<{ id: string; name: string; context: number }>> = {
      openai: [
        { id: "gpt-4o", name: "GPT-4o (Frontier Multimodal)", context: 128_000 },
        { id: "gpt-4o-mini", name: "GPT-4o Mini (Fast Reasoning)", context: 128_000 },
        { id: "o1", name: "o1 (Deep Reasoning)", context: 200_000 },
        { id: "o3-mini", name: "o3 Mini (High-speed Reasoning)", context: 200_000 },
      ],
      anthropic: [
        { id: "claude-3-5-sonnet-20241022", name: "Claude 3.5 Sonnet v2", context: 200_000 },
        { id: "claude-3-5-haiku-20241022", name: "Claude 3.5 Haiku", context: 200_000 },
        { id: "claude-3-opus-20240229", name: "Claude 3 Opus", context: 200_000 },
      ],
      google: [
        { id: "gemini-1.5-pro", name: "Gemini 1.5 Pro (2M Context)", context: 2_000_000 },
        { id: "gemini-1.5-flash", name: "Gemini 1.5 Flash (High Speed)", context: 1_000_000 },
        { id: "gemini-2.0-flash-exp", name: "Gemini 2.0 Flash", context: 1_000_000 },
      ],
      deepseek: [
        { id: "deepseek-chat", name: "DeepSeek V3 (Chat & Coding)", context: 64_000 },
        { id: "deepseek-reasoner", name: "DeepSeek R1 (Reasoning)", context: 64_000 },
      ],
      groq: [
        { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B (Groq LPU)", context: 128_000 },
        { id: "mixtral-8x7b-32768", name: "Mixtral 8x7B (Groq LPU)", context: 32_768 },
      ],
      xai: [
        { id: "grok-2-1212", name: "Grok 2 (Frontier)", context: 128_000 },
        { id: "grok-2-vision-1212", name: "Grok 2 Vision", context: 128_000 },
      ],
    };

    const seeds = standardSeeds[providerId] || [
      { id: `${providerId}-default`, name: `${providerId} Model`, context: 128_000 },
    ];

    routes = convertStandardProviderCatalog(
      providerId,
      driverType,
      seeds.map((s) => ({
        id: s.id,
        name: s.name,
        context_window: s.context,
        capabilities: ["chat", "coding", "reasoning"],
      })),
      {
        tenantId,
        workspaceId: "default",
        connectionId: credentialRef,
        baseUrl: body.base_url,
      }
    );
  }

  // Key hint for UI without leaking plaintext secret
  const keyHint =
    apiKey.length > 8
      ? `${apiKey.slice(0, 3)}...${apiKey.slice(-4)}`
      : "***";

  // Persist shared connection in platform store
  const connection = upsertConnection({
    provider: `inference-${providerId}`,
    tenantId,
    status: "connected",
    authType: "api-key",
    connectedBy: actor.userId,
    connectedAt: new Date().toISOString(),
    usedByApps: ["platform", "workbench", "intelligence"],
    scopes: ["inference", "model_routing"],
    metadata: {
      providerId,
      credentialRef,
      driverType,
      keyHint,
      baseUrl: body.base_url || "",
      modelCount: String(routes.length),
      routesJson: JSON.stringify(routes),
    },
  });

  return NextResponse.json(
    {
      success: true,
      connection,
      routes,
      credentialRef,
    },
    { status: 201 }
  );
}
