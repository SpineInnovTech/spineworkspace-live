/**
 * MCP Pool — Manifest Loader.
 *
 * Validates and normalizes MCP service manifests.
 */

import type { MCPServiceManifest, CapabilityDeclaration } from "./types";

/** Validate a manifest and return normalized version or throw. */
export function validateManifest(raw: unknown): MCPServiceManifest {
  const obj = asRecord(raw);
  const id = asString(obj, "id");
  const name = asString(obj, "name");
  const version = asString(obj, "version");
  const description = optionalString(obj, "description");
  const visibility = asVisibility(asString(obj, "visibility", "internal"));
  const healthEndpoint = optionalString(obj, "healthEndpoint");
  const capabilities = asCapabilityArray(obj.capabilities);

  return {
    id,
    name,
    version,
    description,
    capabilities,
    visibility,
    healthEndpoint: healthEndpoint || "/health",
  };
}

/** Parse a YAML-like manifest object (in practice from JSON/Hono body). */
export function parseManifest(body: unknown): MCPServiceManifest {
  return validateManifest(body);
}

// ─── Validation helpers ──────────────────────────────────────────────────────

function asRecord(v: unknown): Record<string, unknown> {
  if (!v || typeof v !== "object" || Array.isArray(v)) {
    throw new Error("Manifest must be a JSON object");
  }
  return v as Record<string, unknown>;
}

function asString(obj: Record<string, unknown>, key: string, fallback?: string): string {
  const v = obj[key];
  if (typeof v === "string") return v;
  if (fallback !== undefined) return fallback;
  throw new Error(`Manifest field "${key}" is required and must be a string`);
}

function optionalString(obj: Record<string, unknown>, key: string): string | undefined {
  const v = obj[key];
  return typeof v === "string" ? v : undefined;
}

function asVisibility(v: string): "internal" | "external" {
  if (v === "internal" || v === "external") return v;
  throw new Error(`Visibility must be "internal" or "external", got "${v}"`);
}

function asPlane(v: unknown): CapabilityDeclaration["plane"] | undefined {
  if (v === "operational" || v === "cognitive" || v === "development") {
    return v;
  }
  return undefined;
}

function optionalBoolean(obj: Record<string, unknown>, key: string): boolean | undefined {
  const v = obj[key];
  return typeof v === "boolean" ? v : undefined;
}

function asCapabilityArray(v: unknown): CapabilityDeclaration[] {
  if (!Array.isArray(v)) {
    throw new Error("Manifest must have a 'capabilities' array");
  }
  return v.map((item) => {
    const cap = asRecord(item);
    return {
      name: asString(cap, "name"),
      version: asString(cap, "version"),
      description: optionalString(cap, "description"),
      inputSchema: optionalRecord(cap, "inputSchema"),
      outputSchema: optionalRecord(cap, "outputSchema"),
      plane: asPlane(cap.plane),
      crossTenant: optionalBoolean(cap, "crossTenant"),
      machineClient: optionalBoolean(cap, "machineClient"),
    };
  });
}

function optionalRecord(
  obj: Record<string, unknown>,
  key: string
): Record<string, unknown> | undefined {
  const v = obj[key];
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : undefined;
}
