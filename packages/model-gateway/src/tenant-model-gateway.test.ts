import { beforeEach, describe, expect, it, vi } from "vitest";
import { createTenantModelGateway, HostModelHandoffRequiredError } from "./tenant-model-gateway";
import type { ModelRoute } from "@spineworkspace/contracts/infrastructure";
const { generate, stream, constructor } = vi.hoisted(() => ({ generate: vi.fn(), stream: vi.fn(), constructor: vi.fn() }));
vi.mock("./universal-generator", () => ({ UniversalAISDKGenerator: class {
  constructor(options: unknown) { constructor(options); }
  generate = generate; stream = stream;
} }));
const route: ModelRoute = {
  route_id: "r", model_id: "discovered-model", provider_id: "provider", driver_type: "openai-compatible",
  tenant_id: "t", actor_id: "u", connection_id: "c", execution_binding_id: "b", host_adapter: "host",
  source_kind: "tenant_provider", execution_mode: "direct_inference", status: "ready",
  authorization_state: "authorized", attestation_level: "server_verified", health_status: "healthy",
  discovered_via: "host_report", observed_at: new Date().toISOString(),
};
const options = { tenantId: "t", principalId: "u", env: { OPENAI_API_KEY: "platform-key" } };
async function consume(gateway: ReturnType<typeof createTenantModelGateway>) {
  const chunks = []; for await (const chunk of gateway.stream!({ prompt: "hello" })) chunks.push(chunk); return chunks;
}
describe("tenant gateway execution boundary", () => {
  beforeEach(() => { vi.clearAllMocks(); generate.mockResolvedValue({ content: "admitted response" }); stream.mockImplementation(async function* () { yield { content: "admitted stream", done: true }; }); });
  it.each([undefined, []])("does not turn environment keys or empty inventory into models", async availableRoutes => {
    const gateway = createTenantModelGateway({ ...options, availableRoutes });
    await expect(gateway.generate({ prompt: "hello" })).rejects.toThrow(/Activation required/);
    await expect(consume(gateway)).rejects.toThrow(/Activation required/);
    expect(constructor).not.toHaveBeenCalled();
  });
  it("uses the exact admitted model and connection for generation and streaming", async () => {
    const resolveCredential = vi.fn().mockResolvedValue({ apiKey: "host-connection-key" });
    const gateway = createTenantModelGateway({ ...options, availableRoutes: [route], resolveCredential });
    expect(await gateway.generate({ prompt: "hello" })).toMatchObject({ content: "admitted response" });
    expect(await consume(gateway)).toEqual([{ content: "admitted stream", done: true }]);
    expect(resolveCredential).toHaveBeenCalledWith(route);
    expect(constructor).toHaveBeenCalledWith({ route, credential: { apiKey: "host-connection-key" } });
  });
  it("fills the admitted platform gateway endpoint from deployment configuration", async () => {
    const platformRoute = {
      ...route,
      source_kind: "platform_managed" as const,
      execution_mode: "platform_gateway" as const,
      policy_id: "policy-a",
      binding_policy_revision: "1",
    };
    const gateway = createTenantModelGateway({
      ...options,
      env: { ...options.env, CLOUDFLARE_GATEWAY_URL: "https://gateway.example/v1/account/gateway/compat" },
      availableRoutes: [platformRoute],
      platformRouteAuthorization: {
        tenantId: "t",
        principalId: "u",
        policyId: "policy-a",
        policyRevision: "1",
        allowedRouteIds: [platformRoute.route_id],
        allowedIntents: ["reasoning"],
        expiresAt: new Date(Date.now() + 60_000).toISOString(),
      },
      resolveCredential: vi.fn().mockResolvedValue({ apiKey: "scoped-gateway-key" }),
    });
    await gateway.generate({ prompt: "hello" });
    expect(constructor).toHaveBeenCalledWith({
      route: platformRoute,
      credential: { apiKey: "scoped-gateway-key", baseUrl: "https://gateway.example/v1/account/gateway/compat" },
    });
  });

  it("does not use another connection or provider-level credentials", async () => {
    const gateway = createTenantModelGateway({ ...options, availableRoutes: [route], credentialsByProvider: { provider: { apiKey: "wrong" }, other: { apiKey: "wrong" } } });
    await expect(gateway.generate({ prompt: "hello" })).rejects.toThrow(/credentials/);
    await expect(consume(gateway)).rejects.toThrow(/credentials/);
    expect(constructor).not.toHaveBeenCalled();
  });
  it("never returns host handoff as completed assistant content or invokes the SDK", async () => {
    const resolveCredential = vi.fn();
    const gateway = createTenantModelGateway({ ...options, availableRoutes: [{ ...route, source_kind: "host", execution_mode: "host_execution" }], resolveCredential });
    await expect(gateway.generate({ prompt: "hello" })).rejects.toBeInstanceOf(HostModelHandoffRequiredError);
    await expect(consume(gateway)).rejects.toBeInstanceOf(HostModelHandoffRequiredError);
    expect(resolveCredential).not.toHaveBeenCalled(); expect(constructor).not.toHaveBeenCalled();
  });
  it("does not resolve credentials for rejected routes", async () => {
    const resolveCredential = vi.fn();
    const gateway = createTenantModelGateway({ ...options, availableRoutes: [{ ...route, authorization_state: "revoked" }], resolveCredential });
    await expect(gateway.generate({ prompt: "hello", model: route.model_id })).rejects.toThrow(/unavailable/);
    expect(resolveCredential).not.toHaveBeenCalled();
  });
});

it("does not weaken a critical request with a lower configured floor", async () => {
  const gateway = createTenantModelGateway({ ...options, availableRoutes: [{ ...route, tier_class: "fast" }], capabilityFloor: { minTier: "fast" } });
  await expect(gateway.generate({ prompt: "hello", tier: "critical" })).rejects.toThrow(/capability floor/);
});
