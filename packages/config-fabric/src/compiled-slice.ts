import type { ParsedEffectiveConfigBundle } from "./load-effective-config.ts";

/** Worker-safe reads for F2 narrow authority switch (gateway + web vars). */
export function compiledDescopeProjectId(bundle: ParsedEffectiveConfigBundle): string {
  const fromEffective = (
    bundle.config.effective.identity as { descope?: { projectId?: string } } | undefined
  )?.descope?.projectId;
  return fromEffective ?? bundle.config.deploymentVars.DESCOPE_PROJECT_ID ?? "";
}

export function compiledGatewayPublicUrl(bundle: ParsedEffectiveConfigBundle): string {
  const services = bundle.config.effective.services as
    | Record<string, { url?: string; host?: string }>
    | undefined;
  const fromService = services?.gateway?.url;
  return fromService ?? bundle.config.deploymentVars.GATEWAY_URL ?? "";
}
