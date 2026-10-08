// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DepartmentProvider, useDepartment } from "./department-provider";
import { ProjectionDomainDeniedError, type ProjectionProfileClient } from "@/lib/projection-profile-client";

vi.mock("next/navigation", () => ({ usePathname: () => "/workspace" }));

function Probe() {
  const { profileState, profile } = useDepartment();
  return <p data-testid="state">{`${profileState}:${profile ? "profile" : "none"}`}</p>;
}

const client = (getProfile: ProjectionProfileClient["getProfile"]): ProjectionProfileClient => ({ getProfile });

afterEach(cleanup);

describe("DepartmentProvider profile state", () => {
  it("a Gateway DOMAIN_NOT_PERMITTED denial is a final 'denied' state", async () => {
    render(
      <DepartmentProvider departmentSlug="technical-account-success" profileClient={client(async () => { throw new ProjectionDomainDeniedError(); })}>
        <Probe />
      </DepartmentProvider>
    );
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("denied:none"));
  });

  it("any other failure is 'unavailable', not 'denied'", async () => {
    render(
      <DepartmentProvider departmentSlug="account-success" profileClient={client(async () => { throw new Error("boom"); })}>
        <Probe />
      </DepartmentProvider>
    );
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("unavailable:none"));
  });

  it("an unconfigured profile is 'unavailable'", async () => {
    render(
      <DepartmentProvider
        departmentSlug="account-success"
        profileClient={client(async () => ({ status: "unconfigured" }) as never)}
      >
        <Probe />
      </DepartmentProvider>
    );
    await waitFor(() => expect(screen.getByTestId("state").textContent).toBe("unavailable:none"));
  });
});
