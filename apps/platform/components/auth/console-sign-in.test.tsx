// @vitest-environment jsdom

import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ConsoleSignIn } from "./console-sign-in";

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
  vi.restoreAllMocks();
});

describe("ConsoleSignIn social login UI", () => {
  it("renders the frame's provider group above the email form and keeps the real signup link", () => {
    act(() => {
      root.render(
        <ConsoleSignIn
          authUrl="https://auth.fixture/neondb/auth"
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
    act(() => root.render(<ConsoleSignIn authUrl="https://auth.fixture/neondb/auth" workbenchOrigin={null} />));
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

  it("starts live One Auth Google social sign-in on click", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({
        url: "https://auth.fixture/neondb/auth/sign-in/social/init?token=test",
        redirect: true,
      })
    );
    vi.stubGlobal("fetch", fetchMock);
    const assignMock = vi.fn();
    Object.defineProperty(window, "location", {
      value: {
        href: "https://platform.fixture/login",
        search: "",
        assign: assignMock,
      },
      writable: true,
    });

    act(() => {
      root.render(
        <ConsoleSignIn
          authUrl="https://auth.fixture/neondb/auth"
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
      "https://auth.fixture/neondb/auth/sign-in/social",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
      })
    );
    expect(assignMock).toHaveBeenCalledWith(
      "https://auth.fixture/neondb/auth/sign-in/social/init?token=test"
    );
  });

  it("carries the readiness return into Create Account and keeps a first-party copy", () => {
    document.cookie = "spine_console_signup_next=; path=/; max-age=0";
    act(() => {
      root.render(
        <ConsoleSignIn
          authUrl="https://auth.fixture/neondb/auth"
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
          authUrl="https://auth.fixture/neondb/auth"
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
          authUrl="https://auth.fixture/neondb/auth"
          next="/readiness"
          workbenchOrigin="https://app.fixture"
        />
      );
    });

    expect(document.cookie).not.toContain("spine_console_signup_next");
  });
});

describe("ConsoleSignIn held destination (design 26)", () => {
  it("says which Console page opens after sign-in when a deep link is held", () => {
    act(() => root.render(<ConsoleSignIn authUrl="https://auth.fixture/neondb/auth" next="/govern/approvals" workbenchOrigin={null} />));
    const notice = container.querySelector('[data-held-destination]');
    expect(notice?.getAttribute("data-held-destination")).toBe("/govern/approvals");
    expect(notice?.textContent).toContain("opens after you sign in");
  });

  it("shows no notice for home or for a path the Console would not return to", () => {
    act(() => root.render(<ConsoleSignIn authUrl="https://auth.fixture/neondb/auth" next="/" workbenchOrigin={null} />));
    expect(container.querySelector("[data-held-destination]")).toBeNull();
    act(() => root.render(<ConsoleSignIn authUrl="https://auth.fixture/neondb/auth" next="https://evil.example/" workbenchOrigin={null} />));
    expect(container.querySelector("[data-held-destination]")).toBeNull();
  });
});
