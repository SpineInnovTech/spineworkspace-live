/**
 * Spine Fabric server runtime helpers.
 *
 * The application is an experience layer (ADR-2026-12-02-02): it holds no credentials, storage or backend of
 * its own. Every read goes to the Gateway with the caller's verified session, using the same variables the
 * Console and Agentic Home use.
 */

/** Gateway endpoints this app calls. Named once here so the wiring notes and the code cannot drift. */
export const FABRIC_ACTOR_ENDPOINT = "/api/v1/workbench/actor" as const;
export const FABRIC_CONTEXT_GRAPH_ENDPOINT = "/api/v1/context-graph" as const;

export function fabricGatewayOrigin(): string {
  const raw =
    process.env.IW_GATEWAY_URL?.trim() ||
    process.env.GATEWAY_URL?.trim() ||
    process.env.NEXT_PUBLIC_IW_API_URL?.trim() ||
    "https://gateway.spineworkspace.com";
  return raw.replace(/\/+$/, "");
}
