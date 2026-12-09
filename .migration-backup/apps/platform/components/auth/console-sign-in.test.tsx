// @vitest-environment jsdom

import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ConsoleSignIn } from "./console-sign-in";

const AUTH = "https://auth.fixture/neondb/auth";

let root: Root;
let container: HTMLDivElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("ConsoleSignIn social login UI", () => {
  it("renders the frame's provider group above the email form and keeps the real signup link", () => {
    act(() => {
      root.render(
        <ConsoleSignIn
          authUrl={AUTH}
          workbenchOrigin="https://app.fixture"
        />
      );
    });

    const providers = container.querySelector('[aria-label="Sign-in providers"]');
    const form = container.querySelector("form");
    expect(providers && form && Boolean(providers.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(container.querySelector('a[href="https://app.fixture/signup"]')?.textContent).toBe("Create Account");
    expect(container.querySelector('[data-social-provider="google"]')?.textContent).toContain(
      "Continue with Google"
    );
    expect(container.querySelector('[data-social-provider="github"]')?.textContent).toContain(
      "Continue with GitHub"
    );
    expect(container.querySelector('[data-social-provider="microsoft"]')?.textContent).toContain(
      "Continue with Microsoft"
    );
    expect(
      container.querySelector('[data-social-provider="cloudflare-one"]')?.textContent
    ).toContain("Continue with Cloudflare One SSO");
  });

  it("reveals and masks the password only on request without submitting the form", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    act(() => root.render(<ConsoleSignIn authUrl={AUTH} workbenchOrigin={null} />));
    const input = container.querySelector<HTMLInputElement>("#console-password");
    const toggle = container.querySelector<HTMLButtonElement>('[aria-controls="console-password"]');
    expect(input?.type).toBe("password");
    act(() => toggle?.click());
    expect(input?.type).toBe("text");
    expect(toggle?.getAttribute("aria-label")).toBe("Hide password");
    act(() => toggle?.click());
    expect(input?.type).toBe("password");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("starts live One Auth Google social sign-in with mounted callback URLs", async () => {
    vi.stubEnv("NEXT_PUBLIC_CONSOLE_BASE_PATH", "/platform-console");
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({
        url: "https://auth.fixture/neondb/auth/sign-in/social/init?token=test",
        redirect: true,
      })
    );
    vi.stubGlobal("fetch", fetchMock);
    const assignMock = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: {
        href: "https://platform.fixture/platform-console/login",
        origin: "https://platform.fixture",
        search: "",
        assign: assignMock,
      },
      writable: true,
    });

    act(() => {
      root.render(
        <ConsoleSignIn
          authUrl={AUTH}
          next="/members?tab=pending"
          workbenchOrigin="https://app.fixture"
        />
      );
    });

    const googleButton = container.querySelector(
      '[data-social-provider="google"]'
    ) as HTMLButtonElement | null;
    expect(googleButton).not.toBeNull();

    await act(async () => {
      googleButton?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      `${AUTH}/sign-in/social`,
      expect.objectContaining({
        method: "POST",
        credentials: "include",
      })
    );
    const payload = JSON.parse(String(fetchMock.mock.calls[0][1].body));
    expect(payload).toEqual({
      provider: "google",
      callbackURL: "https://platform.fixture/platform-console/login?social=1&next=%2Fmembers%3Ftab%3Dpending",
      errorCallbackURL: "https://platform.fixture/platform-console/login?social_error=1&next=%2Fmembers%3Ftab%3Dpending",
      disableRedirect: true,
    });
    expect(assignMock).toHaveBeenCalledWith(
      "https://auth.fixture/neondb/auth/sign-in/social/init?token=test"
    );
  });

  it("supports Microsoft and surfaces a clear message when the provider is not configured in One Auth", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ code: "PROVIDER_NOT_FOUND" }, { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);
    const assignMock = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: {
        href: "https://platform.fixture/login",
        origin: "https://platform.fixture",
        search: "",
        assign: assignMock,
      },
      writable: true,
    });

    act(() => {
      root.render(<ConsoleSignIn authUrl={AUTH} workbenchOrigin="https://app.fixture" />);
    });

    const msButton = container.querySelector('[data-social-provider="microsoft"]') as HTMLButtonElement | null;
    await act(async () => {
      msButton?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(JSON.parse(String(fetchMock.mock.calls[0][1].body)).provider).toBe("microsoft");
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("isn't enabled yet");
    expect(assignMock).not.toHaveBeenCalled();
  });

  it("exchanges the One Auth JWT for a Console session on social callback return", async () => {
    vi.stubEnv("NEXT_PUBLIC_CONSOLE_BASE_PATH", "/platform-console");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ token: "header.payload.signature" }))
      .mockResolvedValueOnce(Response.json({ destination: "/platform-console/overview" }));
    vi.stubGlobal("fetch", fetchMock);
    const assignMock = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: {
        href: "https://platform.fixture/platform-console/login?social=1",
        origin: "https://platform.fixture",
        search: "?social=1",
        assign: assignMock,
      },
      writable: true,
    });
    const replaceState = vi.spyOn(window.history, "replaceState").mockImplementation(() => {});

    await act(async () => {
      root.render(<ConsoleSignIn authUrl={AUTH} next="/overview" workbenchOrigin={null} socialCallback />);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenNthCalledWith(1, `${AUTH}/token`, { credentials: "include", cache: "no-store" });
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/platform-console/api/v1/auth/session",
      expect.objectContaining({ method: "POST", credentials: "same-origin" })
    );
    expect(assignMock).toHaveBeenCalledWith("/platform-console/overview");
    replaceState.mockRestore();
  });

  it("rejects non-https social redirect URLs", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ url: "javascript:alert(1)" }));
    vi.stubGlobal("fetch", fetchMock);
    const assignMock = vi.fn();
    Object.defineProperty(window, "location", {
      configurable: true,
      value: {
        href: "https://platform.fixture/login",
        origin: "https://platform.fixture",
        search: "",
        assign: assignMock,
      },
      writable: true,
    });

    act(() => {
      root.render(<ConsoleSignIn authUrl={AUTH} workbenchOrigin={null} />);
    });

    const googleButton = container.querySelector('[data-social-provider="google"]') as HTMLButtonElement | null;
    await act(async () => {
      googleButton?.click();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(assignMock).not.toHaveBeenCalled();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("invalid redirect");
  });

  it("carries the readiness return into Create Account and keeps a first-party copy", () => {
    document.cookie = "spine_console_signup_next=; path=/; max-age=0";
    act(() => {
      root.render(
        <ConsoleSignIn
          authUrl={AUTH}
          next="/readiness?step=connectors"
          workbenchOrigin="https://app.fixture"
        />
      );
    });

    const link = container.querySelector<HTMLAnchorElement>('a[href^="https://app.fixture/signup"]');
    expect(link?.getAttribute("href")).toBe(
      `https://app.fixture/signup?console_next=${encodeURIComponent("/readiness?step=connectors")}`
    );
    act(() => link?.click());
    expect(document.cookie).toContain(
      `spine_console_signup_next=${encodeURIComponent("/readiness?step=connectors")}`
    );
    document.cookie = "spine_console_signup_next=; path=/; max-age=0";
  });

  it("keeps the plain signup link and writes no cookie without a return", () => {
    document.cookie = "spine_console_signup_next=; path=/; max-age=0";
    act(() => {
      root.render(
        <ConsoleSignIn
          authUrl={AUTH}
          workbenchOrigin="https://app.fixture"
        />
      );
    });

    const link = container.querySelector<HTMLAnchorElement>('a[href="https://app.fixture/signup"]');
    expect(link).not.toBeNull();
    act(() => link?.click());
    expect(document.cookie).not.toContain("spine_console_signup_next");
  });

  it("clears a stale preserved return as soon as the sign-in page mounts", () => {
    document.cookie = "spine_console_signup_next=%2Freadiness; path=/; max-age=600";
    act(() => {
      root.render(
        <ConsoleSignIn
          authUrl={AUTH}
          next="/readiness"
          workbenchOrigin="https://app.fixture"
        />
      );
    });

    expect(document.cookie).not.toContain("spine_console_signup_next");
  });
});
