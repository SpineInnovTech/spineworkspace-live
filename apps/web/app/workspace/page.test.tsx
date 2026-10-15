// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import WorkspacePage from "./page";

vi.mock("@/lib/hooks/use-authenticated-user", () => ({
  useAuthenticatedUser: () => ({
    user: {
      userId: "usr_alice",
      tenantId: "cust_zero_tenant",
      roles: ["Account Success Lead"],
      workProfile: { role: "Account Success Lead", projectionId: "account-success" },
    },
    status: "authenticated",
  }),
}));

vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({
    department: { slug: "account-success", name: "Account Success" },
    profile: { projectionId: "account-success" },
  }),
}));

afterEach(() => {
  cleanup();
});

describe("WorkspacePage (/workspace route)", () => {
  it("renders BlueprintWorkbench by default with Account Success Shell", async () => {
    const page = await WorkspacePage({});
    render(page);

    expect(screen.getByTestId("blueprint-workbench")).toBeDefined();
    expect(screen.getByTestId("blueprint-mode-bar")).toBeDefined();
    expect(screen.getByTestId("account-success-shell")).toBeDefined();
  });

  it("renders Canvas Mode directly when mode=canvas is passed", async () => {
    const page = await WorkspacePage({
      searchParams: Promise.resolve({ mode: "canvas" }),
    });
    render(page);

    expect(screen.getByTestId("canvas-mode")).toBeDefined();
    expect(screen.getByText("Acme Corp — Renewal Plan")).toBeDefined();
    expect(screen.getByTestId("canvas-exec-summary")).toBeDefined();
  });

  it("renders Graph Mode directly when mode=graph is passed", async () => {
    const page = await WorkspacePage({
      searchParams: Promise.resolve({ mode: "graph" }),
    });
    render(page);

    expect(screen.getByTestId("graph-mode")).toBeDefined();
    expect(screen.getByText("Acme Corp — Context Graph")).toBeDefined();
  });

  it("renders Twin Mode directly when mode=twin is passed", async () => {
    const page = await WorkspacePage({
      searchParams: Promise.resolve({ mode: "twin" }),
    });
    render(page);

    expect(screen.getByTestId("twin-mode")).toBeDefined();
    expect(screen.getByText("Renewal Planning — Active Work")).toBeDefined();
  });
});
