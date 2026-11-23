import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PUBLISHED_ROUTES } from "../../../../../services/intelligence/src/lib/route-registry";
import { intelligenceBaseUrl, readPublishedContract } from "./intelligence";

vi.mock("server-only", () => ({}));
const fixture = () => ({
  service: "intelligence",
  version: "1.0.0",
  routes: structuredClone(PUBLISHED_ROUTES),
});
beforeEach(() => {
  vi.stubEnv("INTELLIGENCE_URL", "https://intelligence.fixture.example");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(fixture()))
  );
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("accepts the actual published registry and strips unexpected fields", async () => {
  const value = {
    ...fixture(),
    secret: "private",
    routes: fixture().routes.map((route) => ({ ...route, secret: "private" })),
  };
  vi.mocked(fetch).mockResolvedValue(Response.json(value));
  const result = await readPublishedContract();
  expect(result.kind).toBe("ok");
  if (result.kind !== "ok") throw new Error("Expected contract");
  expect(result.data.routes).toEqual(PUBLISHED_ROUTES);
  expect(result.source.verifiedAt).toBeTruthy();
  expect(JSON.stringify(result)).not.toContain("private");
  expect(fetch).toHaveBeenCalledWith(
    "https://intelligence.fixture.example/v1/contract",
    expect.objectContaining({
      cache: "no-store",
      redirect: "manual",
      signal: expect.any(AbortSignal),
    })
  );
});

it.each([
  null,
  [],
  {},
  { ...fixture(), service: "other" },
  { ...fixture(), routes: null },
  { ...fixture(), routes: [{ ...fixture().routes[0], auth: "invented" }] },
  { ...fixture(), routes: [{ ...fixture().routes[0], method: "TRACE" }] },
  { ...fixture(), routes: [{ ...fixture().routes[0], summary: null }] },
  { ...fixture(), routes: [{ ...fixture().routes[0], path: "//other.example" }] },
  { ...fixture(), routes: [fixture().routes[0], fixture().routes[0]] },
])("returns a recoverable state for malformed successful JSON %#", async (value) => {
  vi.mocked(fetch).mockResolvedValue(Response.json(value));
  const result = await readPublishedContract();
  expect(result.kind).toBe("error");
  expect(JSON.stringify(result)).not.toContain("verifiedAt");
});

it("accepts an empty published registry as empty data", async () => {
  vi.mocked(fetch).mockResolvedValue(Response.json({ ...fixture(), routes: [] }));
  expect((await readPublishedContract()).kind).toBe("ok");
});

it("aborts a stalled read after the configured deadline and offers recovery", async () => {
  const controller = new AbortController();
  const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(controller.signal);
  vi.mocked(fetch).mockImplementation(
    async (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener(
          "abort",
          () => reject(new Error("private transport details")),
          { once: true }
        );
      })
  );
  const request = readPublishedContract();
  expect(timeout).toHaveBeenCalledWith(8_000);
  controller.abort();
  const result = await request;
  expect(result.kind).toBe("error");
  expect(JSON.stringify(result)).toContain("Reload to try again");
  expect(JSON.stringify(result)).not.toContain("private transport details");
});

it.each([401, 403, 503])(
  "keeps HTTP%s unavailable instead of inventing a contract",
  async (status) => {
    vi.mocked(fetch).mockResolvedValue(Response.json(fixture(), { status }));
    expect((await readPublishedContract()).kind).toBe("error");
  }
);

it.each([
  "",
  "not a URL",
  "javascript:alert(1)",
  "https://user:secret@fixture.example",
  "https://fixture.example/?token=private",
  "https://fixture.example/#private",
  "https://fixture.example/subpath",
  "http://remote.fixture.example",
])("does not fetch an invalid configured origin: %s", async (value) => {
  vi.stubEnv("INTELLIGENCE_URL", value);
  expect(intelligenceBaseUrl()).toBeNull();
  expect((await readPublishedContract()).kind).toBe("unbound");
  expect(fetch).not.toHaveBeenCalled();
});

it("supports a loopback fixture origin", () => {
  vi.stubEnv("INTELLIGENCE_URL", "http://127.0.0.1:41234/");
  expect(intelligenceBaseUrl()).toBe("http://127.0.0.1:41234");
});
