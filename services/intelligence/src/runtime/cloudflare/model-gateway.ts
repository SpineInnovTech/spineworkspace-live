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
  }
): ModelGateway {
  return createCloudflareModelGateway({
    ai: env.AI,
    openRouterApiKey: env.OPENROUTER_API_KEY,
    openaiApiKey: env.OPENAI_API_KEY,
    xaiApiKey: env.XAI_API_KEY,
    googleApiKey: env.GOOGLE_API_KEY,
    anthropicApiKey: env.ANTHROPIC_API_KEY,
    aiGatewayId: env.AI_GATEWAY_ID,
    aiGatewayAccountId: env.AI_GATEWAY_ACCOUNT_ID,
    aiSearch: env.AI_SEARCH,
    availableRoutes: options?.availableRoutes,
    authority: options?.authority,
  });
}
