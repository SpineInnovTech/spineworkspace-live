/**
 * Intelligence service composition — wires Cloudflare bindings to ModelGateway port.
 */

import type {
  ModelGateway,
  ModelRoute,
  ModelRoutingAuthority,
} from "@spineworkspace/contracts/infrastructure";
import {
  createCloudflareModelGateway,
  type AiSearchBinding,
  type CloudflareAiBinding,
} from "@spineworkspace/cloudflare-adapters";

export interface IntelligenceModelEnv {
  AI?: CloudflareAiBinding;
  OPENROUTER_API_KEY?: string;
  OPENAI_API_KEY?: string;
  XAI_API_KEY?: string;
  GOOGLE_API_KEY?: string;
  ANTHROPIC_API_KEY?: string;
  AI_GATEWAY_ID?: string;
  AI_GATEWAY_ACCOUNT_ID?: string;
  AI_SEARCH?: AiSearchBinding;
}

export function createModelGatewayFromEnv(
  env: IntelligenceModelEnv,
  options?: {
    availableRoutes?: ModelRoute[];
    authority?: ModelRoutingAuthority;
    intent?: string;
    workersAiBindingId?: string;
    resolveCredential?: Parameters<typeof createCloudflareModelGateway>[0]["resolveCredential"];
  }
): ModelGateway {
  return createCloudflareModelGateway({
    ai: env.AI,
    workersAiBindingId: options?.workersAiBindingId,
    aiSearch: env.AI_SEARCH,
    availableRoutes: options?.availableRoutes,
    authority: options?.authority,
    intent: options?.intent,
    resolveCredential: options?.resolveCredential,
  });
}
