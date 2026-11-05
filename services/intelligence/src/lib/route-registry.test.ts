import { describe, it, expect, vi } from "vitest";

// The worker entry imports Workflow classes that only exist in the Workers
// runtime; the contract endpoints never touch them.
vi.mock("cloudflare:workers", () => ({
  WorkflowEntrypoint: class {},
  WorkflowEvent: class {},
  WorkflowStep: class {},
  DurableObject: class {},
}));
import {
  PUBLISHED_ROUTES,
  buildOpenApiDocument,
  resolveRouteOwner,
} from "./route-registry";
import worker from "../index";

describe("published route contract", () => {
  it("declares no duplicate method and path", () => {
    const seen = new Set<string>();
    for (const route of PUBLISHED_ROUTES) {
      const key = `${route.method} ${route.path}`;
      expect(seen.has(key), `duplicate route: ${key}`).toBe(false);
      seen.add(key);
    }
  });

  it("gives every route a summary and a tag", () => {
    for (const route of PUBLISHED_ROUTES) {
      expect(route.summary.length, `${route.method} ${route.path}`).toBeGreaterThan(0);
      expect(route.tag.length, `${route.method} ${route.path}`).toBeGreaterThan(0);
    }
  });

  it("resolves every published route to the component that handles it", () => {
    for (const route of PUBLISHED_ROUTES) {
      expect(
        resolveRouteOwner(route.path),
        `${route.method} ${route.path} is declared as ${route.owner}`
      ).toBe(route.owner);
    }
  });

  it("publishes every route in the OpenAPI document", () => {
    const doc = buildOpenApiDocument() as {
      openapi: string;
      paths: Record<string, Record<string, unknown>>;
    };

    expect(doc.openapi).toBe("3.1.0");

    for (const route of PUBLISHED_ROUTES) {
      const openApiPath = route.path.replace(/:([A-Za-z0-9_]+)/g, "{$1}");
      const operation = doc.paths[openApiPath]?.[route.method.toLowerCase()];
      expect(
        operation,
        `${route.method} ${openApiPath} missing from OpenAPI document`
      ).toBeDefined();
    }
  });

  it("keeps the model configuration API reachable", () => {
    // These were registered on the cognitive sub-app but never dispatched, so
    // they returned 404 in production. The dispatch now routes them.
    const previouslyDead = [
      "/v1/ai/models",
      "/v1/ai/config",
      "/v1/status",
      "/v1/outcome/feedback",
      "/v1/outcome/effectiveness",
      "/v1/entity360/account/acc_123",
    ];

    for (const path of previouslyDead) {
      expect(resolveRouteOwner(path), `${path} must reach the cognitive app`).toBe(
        "cognitive"
      );
    }
  });

  it("serves the contract and the OpenAPI document without credentials", async () => {
    const env = {} as never;
    const ctx = {} as never;

    const contractRes = await worker.fetch(
      new Request("https://intelligence.test/v1/contract"),
      env,
      ctx
    );
    expect(contractRes.status).toBe(200);
    const contract = (await contractRes.json()) as { routes: unknown[] };
    expect(contract.routes).toHaveLength(PUBLISHED_ROUTES.length);

    const openApiRes = await worker.fetch(
      new Request("https://intelligence.test/v1/openapi.json"),
      env,
      ctx
    );
    expect(openApiRes.status).toBe(200);
    const doc = (await openApiRes.json()) as { openapi: string };
    expect(doc.openapi).toBe("3.1.0");
  });

  it("does not let a broader prefix swallow a more specific owner", () => {
    expect(resolveRouteOwner("/v1/proposals/abc/approve")).toBe("govern");
    expect(resolveRouteOwner("/v1/memory/personal")).toBe("memory");
    expect(resolveRouteOwner("/v1/twin/chat")).toBe("cognitive");
    expect(resolveRouteOwner("/v1/accelerator/health-score")).toBe("think");
    expect(resolveRouteOwner("/execute")).toBe("act");
    expect(resolveRouteOwner("/v1/contract")).toBe("contract");
  });
});
