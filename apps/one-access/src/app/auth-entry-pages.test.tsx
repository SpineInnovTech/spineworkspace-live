import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import SignInPage from "./sign-in/page";
import SignUpPage from "./sign-up/page";

const mocks = vi.hoisted(() => ({ redirect: vi.fn(() => { throw new Error("NEXT_REDIRECT"); }) }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("legacy sign-in and sign-up pages", () => {
  it.each([
    { page: SignInPage, path: "/login" },
    { page: SignUpPage, path: "/signup" },
  ])("hands $path to the configured identity owner without collecting credentials", async ({ page, path }) => {
    vi.stubEnv("WEB_APP_URL", "https://workspace.example.test");
    await expect(page({ searchParams: Promise.resolve({ next: "/workspace", email: "fixture@example.test", password: "fixture-only" }) }))
      .rejects.toThrow("NEXT_REDIRECT");
    expect(mocks.redirect).toHaveBeenCalledWith(`https://workspace.example.test${path}?next=%2Fworkspace`);
  });

  it.each([SignInPage, SignUpPage])("shows unavailable when identity configuration is absent", async (page) => {
    vi.stubEnv("WEB_APP_URL", undefined);
    vi.stubEnv("NEXT_PUBLIC_WEB_APP_URL", undefined);
    const markup = renderToStaticMarkup(await page({ searchParams: Promise.resolve({}) }));
    expect(mocks.redirect).not.toHaveBeenCalled();
    expect(markup).toContain("unavailable");
    expect(markup).not.toContain("<form");
    expect(markup).not.toContain("<input");
    expect(markup).not.toContain("Account created");
  });
});
