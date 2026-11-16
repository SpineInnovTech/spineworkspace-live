import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Viewer } from "@/lib/server/viewer";

const { getViewer } = vi.hoisted(() => ({ getViewer: vi.fn() }));

vi.mock("@/lib/server/viewer", () => ({ getViewer }));
vi.mock("@/components/console/module-page", () => ({
  ConsolePage: ({ title, children }: { title: string; children: ReactNode }) =>
    createElement("main", null, createElement("h1", null, title), children),
}));
vi.mock("@spineworkspace/design-system/primitives", () => {
  const section = ({
    title,
    description,
    children,
  }: {
    title: string;
    description?: string;
    children: ReactNode;
  }) => createElement("section", null, createElement("h2", null, title), description, children);
  return {
    Banner: section,
    Panel: section,
    Button: ({ children }: { children: ReactNode }) => createElement("span", null, children),
  };
});

import OnboardingPage from "./page";

const viewer: Viewer = {
  userId: "fixture-user",
  tenantId: "fixture-tenant",
  workspaceId: "fixture-workspace",
  profile: "admin",
  platformOwner: false,
  environment: "development",
  via: "session",
};

beforeEach(() => {
  getViewer.mockReset();
  getViewer.mockResolvedValue(viewer);
  vi.stubGlobal(
    "fetch",
    vi.fn(() => {
      throw new Error("Unexpected provisioning request");
    })
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("guides the verified workspace to its existing setup owners without claiming provisioning", async () => {
  const html = renderToStaticMarkup(await OnboardingPage());
  for (const path of ["/integrate", "/configure", "/integrate/activate", "/readiness"]) {
    expect(html).toContain(`href="${path}"`);
  }
  expect(html).toContain("Set up your workspace");
  expect(html).toContain("independent verification");
  expect(html).not.toMatch(/Tenant provisioned|Onboarding complete|<form|postgresql:/);
  expect(fetch).not.toHaveBeenCalled();
});

it.each(["operator", "integrator", "member"] as const)(
  "explains the administrator's role to a %s while allowing personal tool setup",
  async (profile) => {
    getViewer.mockResolvedValue({ ...viewer, profile });
    const html = renderToStaticMarkup(await OnboardingPage());
    expect(html).toContain("You can connect your own tools");
    expect(html).toContain("Your workspace administrator manages configuration");
    expect(html).toContain('href="/integrate"');
    expect(fetch).not.toHaveBeenCalled();
  }
);

it("directs a guest to access review without offering setup controls", async () => {
  getViewer.mockResolvedValue({ ...viewer, profile: "guest" });
  const html = renderToStaticMarkup(await OnboardingPage());
  expect(html).toContain("Workspace access needed");
  expect(html).toContain('href="/account"');
  expect(html).not.toContain('href="/integrate"');
  expect(html).not.toContain('href="/integrate/activate"');
  expect(fetch).not.toHaveBeenCalled();
});

it("shows session recovery instead of setup content when verification is unavailable", async () => {
  vi.stubEnv("ONE_ACCESS_LOGIN_URL", "https://app.spineworkspace.com/login");
  getViewer.mockResolvedValue(null);
  const html = renderToStaticMarkup(await OnboardingPage());
  expect(html).toContain("We couldn’t verify your session");
  expect(html).toContain("Try again");
  expect(html).toContain("Sign in");
  expect(html).not.toContain("Open Integration Manager");
  expect(fetch).not.toHaveBeenCalled();
});
