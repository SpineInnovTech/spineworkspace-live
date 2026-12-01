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
  it("renders the social login enabled UI buttons above the email/password form", () => {
    act(() => {
      root.render(
        <ConsoleSignIn
          authUrl="https://auth.fixture/neondb/auth"
          workbenchOrigin="https://app.fixture"
        />
      );
    });

    expect(container.textContent).toContain("Social login enabled");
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
});
