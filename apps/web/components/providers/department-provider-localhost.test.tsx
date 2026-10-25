// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DepartmentProvider } from "./department-provider";
import { IASidebar } from "@/components/shell/ia-sidebar";
import {
  publishRoutedDepartmentProfile,
  resetRoutedDepartmentProfileForTests,
} from "@/lib/department-profile-bridge";
import type { ResolvedProjectionProfile } from "@spineworkspace/workbench-config";

vi.mock("next/navigation", () => ({
  usePathname: () => "/workspace/work/tickets",
  useParams: () => ({ view: ["tickets"] }),
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

describe("DepartmentProvider localhost (no projection hint)", () => {
  afterEach(() => {
    resetRoutedDepartmentProfileForTests();
    cleanup();
  });

  it("does not fabricate a Founder profile when the server cannot resolve a profile", async () => {
    const getProfile = vi.fn().mockRejectedValue(new Error("Profile unavailable"));
    render(
      <DepartmentProvider departmentSlug={null} profileClient={{ getProfile }}>
        <IASidebar />
      </DepartmentProvider>
    );

    await waitFor(() => {
      expect(getProfile).toHaveBeenCalledWith("", "personal");
    });
    expect(screen.queryByText("Founder / Executive")).toBeNull();
  });

  it("reflects compose profile published from Work region", async () => {
    const routed: ResolvedProjectionProfile = {
      status: "configured",
      projectionId: "support",
      dimensions: {} as ResolvedProjectionProfile["dimensions"],
      navigation: {
        common: [],
        work: [
          {
            id: "tickets",
            label: "Tickets",
            path: "tickets",
            kind: "table",
            entity: "ticket",
            description: "Support tickets",
          },
        ],
        ecosystem: [],
        platform: [],
      },
      selectedView: {
        id: "tickets",
        label: "Tickets",
        path: "tickets",
        kind: "table",
        entity: "ticket",
        description: "Support tickets",
      },
      fieldVisibility: [],
      contextLimits: {} as ResolvedProjectionProfile["contextLimits"],
      capabilities: [],
      skills: [],
      agents: [],
      workflows: [],
      pipelines: [],
      interactionPolicy: {
        placement: "contextual",
        globalSticky: false,
        twinState: "silent",
        controls: [],
      },
    };

    render(
      <DepartmentProvider departmentSlug={null} profileClient={{ getProfile: async () => routed }}>
        <IASidebar />
      </DepartmentProvider>
    );

    publishRoutedDepartmentProfile(routed);

    await waitFor(() => {
      expect(screen.getByText("Tickets")).toBeTruthy();
    });
    expect(screen.queryByText("Founder / Executive")).toBeNull();
  });
});
