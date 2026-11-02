/** @vitest-environment jsdom */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthHeroShell } from "./auth-hero-shell";
import LoginPage from "@/app/login/page";

const state = vi.hoisted(() => ({ query: "", suspend: false }));
const never = new Promise<void>(() => undefined);
vi.mock("next/navigation", () => ({
  useSearchParams: () => {
    if (state.suspend) throw never;
    return new URLSearchParams(state.query);
  },
}));
vi.mock("@/components/auth/neon-auth-view", () => ({
  NeonAuthSignIn: ({ next, mode }: { next: string; mode: string }) =>
    <div data-testid="identity-form" data-next={next} data-mode={mode}>Identity form</div>,
}));

afterEach(() => { cleanup(); state.query = ""; state.suspend = false; });

describe("shared auth entry layout", () => {
  it.each(["login", "signup"] as const)("uses the app card and theme tokens for %s", (variant) => {
    const { container } = render(<AuthHeroShell variant={variant} caption="Account access"><h1>Continue</h1></AuthHeroShell>);
    const main = screen.getByRole("main");
    expect(main.className).toContain("bg-background");
    expect(main.className).toContain("min-h-svh");
    const card = container.querySelector("[data-auth-card]");
    expect(card?.getAttribute("data-slot")).toBe("card");
    expect(card?.className).toContain("bg-card");
    expect(container.querySelector("aside")?.className).toContain("lg:bg-sidebar");
    expect(container.querySelector("[style]")).toBeNull();
    expect(screen.getByRole("link", { name: "Back to home" }).getAttribute("data-slot")).toBe("button");
    expect(screen.getByRole("link", { name: "Get help" })).toBeTruthy();
  });

  it("keeps the login heading and default return destination", () => {
    render(<LoginPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Sign in to your workspace" })).toBeTruthy();
    expect(screen.getByTestId("identity-form").getAttribute("data-mode")).toBe("sign-in");
    expect(screen.getByTestId("identity-form").getAttribute("data-next")).toBe("/workspace/my-work");
    expect(screen.getByRole("link", { name: "Sign up" }).getAttribute("href")).toBe("/signup?next=%2Fworkspace%2Fmy-work");
  });

  it("preserves a safe return path through sign-in and sign-up", () => {
    state.query = "next=%2Fworkspace%2Fwork%2Fsales%2Fdashboard&entry_domain=finance";
    render(<LoginPage />);
    expect(screen.getByText("Sign in to continue to Sales.")).toBeTruthy();
    expect(screen.getByTestId("identity-form").getAttribute("data-next")).toBe("/workspace/work/sales/dashboard");
    const signup = new URL(screen.getByRole("link", { name: "Sign up" }).getAttribute("href")!, "https://app.example.test");
    expect(signup.searchParams.get("next")).toBe("/workspace/work/sales/dashboard");
    expect(signup.searchParams.get("entry_domain")).toBe("sales");
  });

  it("announces loading without relying on a moving spinner", () => {
    state.suspend = true;
    render(<LoginPage />);
    expect(screen.getByRole("status").textContent).toBe("Loading sign-in…");
    expect(screen.getByRole("status").querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });
});
