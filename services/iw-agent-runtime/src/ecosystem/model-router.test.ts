import { describe, it, expect, vi, afterEach } from "vitest";
import { parseModelId, buildFallbackChain, chatComplete } from "./model-router";
import type { Env } from "../types";

afterEach(() => vi.restoreAllMocks());

function baseEnv(overrides: Partial<Env> = {}): Env {
  return { AI: { run: vi.fn() }, DEFAULT_CHAT_MODEL: "", ...overrides } as unknown as Env;
}

describe("parseModelId — provider-agnostic routing", () => {
  it("routes @cf/* to Cloudflare", () => {
    expect(parseModelId("@cf/meta/llama-3.3-70b-instruct-fp8-fast")).toEqual({
      provider: "cloudflare",
      model: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    });
  });
  it("strips the openrouter/ prefix", () => {
    expect(parseModelId("openrouter/x-ai/grok-4.1-fast")).toEqual({
      provider: "openrouter",
      model: "x-ai/grok-4.1-fast",
    });
  });
  it("routes bare provider ids (anthropic/openai/x-ai) through OpenRouter", () => {
    expect(parseModelId("anthropic/claude-sonnet-4").provider).toBe("openrouter");
    expect(parseModelId("openai/gpt-4o").provider).toBe("openrouter");
  });
  it("defaults to CF primary when empty", () => {
    expect(parseModelId(undefined).provider).toBe("cloudflare");
  });
});

describe("buildFallbackChain", () => {
  it("orders requested → default → CF primary → CF fast and de-dupes", () => {
    const env = baseEnv({ DEFAULT_CHAT_MODEL: "@cf/meta/llama-3.3-70b-instruct-fp8-fast" });
    const chain = buildFallbackChain(env, "openrouter/x-ai/grok-4.1-fast");
    expect(chain[0]).toBe("openrouter/x-ai/grok-4.1-fast");
    expect(new Set(chain).size).toBe(chain.length);
  });
});

describe("chatComplete", () => {
  it("honors a configured OpenRouter model (no silent CF override)", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ choices: [{ message: { content: "grok says hi" } }] }), {
        status: 200,
      })
    );
    const env = baseEnv({
      DEFAULT_CHAT_MODEL: "openrouter/x-ai/grok-4.1-fast",
      OPENROUTER_API_KEY: "sk-or-test",
    });
    const out = await chatComplete(env, [{ role: "user", content: "hi" }]);
    expect(out.provider).toBe("openrouter");
    expect(out.model).toBe("openrouter/x-ai/grok-4.1-fast");
    expect(out.reply).toBe("grok says hi");
    // the bare model id (prefix stripped) is what OpenRouter receives
    const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(body.model).toBe("x-ai/grok-4.1-fast");
  });

  it("falls back to Cloudflare and REPORTS it when OpenRouter has no key", async () => {
    const aiRun = vi.fn().mockResolvedValue({ response: "cf fallback reply" });
    const env = baseEnv({
      AI: { run: aiRun },
      DEFAULT_CHAT_MODEL: "openrouter/x-ai/grok-4.1-fast", // no OPENROUTER_API_KEY set
    });
    const out = await chatComplete(env, [{ role: "user", content: "hi" }]);
    expect(out.provider).toBe("cloudflare");
    expect(out.model).toContain("fallback");
    expect(out.reply).toBe("cf fallback reply");
  });

  it("uses Cloudflare directly for a @cf/ model", async () => {
    const aiRun = vi.fn().mockResolvedValue({ response: "llama reply" });
    const env = baseEnv({ AI: { run: aiRun } });
    const out = await chatComplete(
      env,
      [{ role: "user", content: "hi" }],
      "@cf/meta/llama-3.1-8b-instruct"
    );
    expect(out.provider).toBe("cloudflare");
    expect(aiRun).toHaveBeenCalledWith("@cf/meta/llama-3.1-8b-instruct", expect.any(Object));
    expect(out.reply).toBe("llama reply");
  });
});
