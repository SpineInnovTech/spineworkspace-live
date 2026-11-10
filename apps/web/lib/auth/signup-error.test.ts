import { afterEach, expect, it, vi } from "vitest";
import { createClient } from "@neondatabase/neon-js";
import { BetterAuthReactAdapter } from "@neondatabase/neon-js/auth/react/adapters";
import { signupErrorMessage } from "./signup-error";

afterEach(() => vi.unstubAllGlobals());

it.each([
  ["USER_ALREADY_EXISTS", "Sign in instead"],
  ["PASSWORD_TOO_SHORT", "longer password"],
  ["INVALID_ORIGIN", "configuration needs attention"],
  ["SIGN_UP_DISABLED", "configuration needs attention"],
  ["VALIDATION_ERROR", "Check your name"],
])("classifies %s with an actionable, bounded reference", (code, text) => {
  const result = signupErrorMessage({ code, status: 400, message: "private provider message" });
  expect(result).toContain(text);
  expect(result).toContain(`Reference: ${code} (HTTP 400)`);
  expect(result).not.toContain("private");
});

it.each([
  ["USER_ALREADY_EXISTS", "Sign in instead", "USER_ALREADY_EXISTS"],
  ["PASSWORD_TOO_SHORT", "password that meets", "WEAK_PASSWORD"],
  ["VALIDATION_ERROR", "Check your name", "VALIDATION_ERROR"],
])("classifies the installed Neon's normalized %s signup error", async (providerCode, message, reference) => {
  const fetcher = vi.fn(async () => Response.json({ code: providerCode, message: "private upstream details" }, { status: 422 }));
  vi.stubGlobal("fetch", fetcher);
  const client = createClient({ auth: { url: "https://identity.fixture.test/neondb/auth", adapter: BetterAuthReactAdapter() }, dataApi: { url: "https://identity.fixture.test" } });
  let failure: unknown;
  try {
    const result = await client.auth.signUp.email({ name: "Fixture", email: "fixture@example.test", password: "fixture-only-password" });
    failure = result.error;
  } catch (error) {
    failure = error;
  }
  expect(fetcher).toHaveBeenCalled();
  const shown = signupErrorMessage(failure);
  expect(shown).toContain(message);
  expect(shown).toContain(`Reference: ${reference}`);
  expect(shown).not.toMatch(/private|fixture@example|fixture-only-password/);
});

it("never reflects unknown codes, provider messages or credentials", () => {
  expect(signupErrorMessage({ code: "PRIVATE_EMAIL_AND_TOKEN", status: 422, message: "password=private", email: "private@example.test" }))
    .toBe("Could not create your account. Check the details and try again. Reference: SIGNUP_REJECTED (HTTP 422).");
  expect(signupErrorMessage({ code: "__proto__", status: "private" })).toContain("SIGNUP_UNAVAILABLE");
  expect(signupErrorMessage(new Error("secret payload"))).not.toContain("secret");
});

it.each([
  ["USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL", "Sign in instead", "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"],
  ["PASSWORD_TOO_SHORT", "longer password", "PASSWORD_TOO_SHORT"],
  ["VALIDATION_ERROR", "Check your name", "VALIDATION_ERROR"],
  ["PRIVATE_EMAIL_AND_TOKEN", "Check the details", "SIGNUP_REJECTED"],
])("preserves safe signup guidance for raw %s through the installed SDK", async (providerCode, message, reference) => {
  const fetcher = vi.fn(async () => Response.json({ code: providerCode, message: "private upstream details" }, { status: 422 }));
  vi.stubGlobal("fetch", fetcher);
  const client = createClient({ auth: { url: "https://identity.fixture.test/neondb/auth", adapter: BetterAuthReactAdapter() }, dataApi: { url: "https://identity.fixture.test" } });
  const result = await client.auth.signUp.email({ name: "Fixture", email: "fixture@example.test", password: "fixture-only-password" }, {
    customFetchImpl: (input, init) => fetch(input, init),
  });
  expect(fetcher).toHaveBeenCalledTimes(1);
  const shown = signupErrorMessage(result.error);
  expect(shown).toContain(message);
  expect(shown).toContain(`Reference: ${reference} (HTTP 422)`);
  expect(shown).not.toMatch(/private|fixture@example|fixture-only-password/i);
});

it("retains SDK success hooks and credentials on the signup-only fetch override", async () => {
  const fetcher = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
    expect(init?.credentials).toBe("include");
    return Response.json({ token: "fixture-session", user: { id: "fixture-user" } });
  });
  vi.stubGlobal("fetch", fetcher);
  const onSuccess = vi.fn();
  const client = createClient({ auth: { url: "https://identity.fixture.test/neondb/auth", adapter: BetterAuthReactAdapter({ fetchOptions: { credentials: "include", onSuccess } }) }, dataApi: { url: "https://identity.fixture.test" } });
  const result = await client.auth.signUp.email({ name: "Fixture", email: "fixture@example.test", password: "fixture-only-password" }, {
    customFetchImpl: (input, init) => fetch(input, init),
  });
  expect(result.error).toBeNull();
  expect(result.data?.token).toBe("fixture-session");
  expect(onSuccess).toHaveBeenCalledOnce();
});
