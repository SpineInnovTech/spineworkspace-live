import { describe, expect, it } from "vitest";
import hostAdapters from "../../../../config/hosts/host-adapters.json";
import {
  CONNECTED_LOVABLE_PROJECT,
  EMPTY_ACCOUNT_SUCCESS_HOME,
  advanceAccountSuccessJourney,
  createAccountSuccessJourney,
  executionMayProceedAsComplete,
  organizationBoundary,
  technicalAccountProjection,
  type AccountSuccessJourney,
} from "./signup-to-continuity";

const hosts = new Set((hostAdapters.adapters as Array<{ id: string }>).map((adapter) => adapter.id));

function apply(journey: AccountSuccessJourney, action: { type: string } & Record<string, unknown>) {
  const result = advanceAccountSuccessJourney(journey, action, hosts);
  expect(result.ok, result.ok ? "" : result.reason).toBe(true);
  if (!result.ok) throw new Error(result.reason);
  return result.journey;
}

const organization = {
  companyName: "Acme Corp",
  primaryDomain: "acme.example",
  country: "US",
  timezone: "America/New_York",
  industry: "Software",
  companySize: "51-200",
};

describe("Account Success signup to continuity", () => {
  it("carries one new user from signup through the next session", () => {
    let journey = createAccountSuccessJourney();
    journey = apply(journey, { type: "sign_up", signupCase: "new_customer" });
    expect(journey.dataLoad).toMatchObject({ phase: "creamy", fullSyncDelayHours: 12 });
    expect(
      Date.parse(journey.dataLoad!.fullSyncDueAt) - Date.parse(journey.dataLoad!.creamyStartedAt)
    ).toBe(12 * 60 * 60 * 1000);
    journey = apply(journey, {
      type: "verify_identity",
      authority: "one_access",
      principalId: "person-1",
      hostId: "cursor",
    });
    journey = apply(journey, { type: "establish_tenant", tenantId: "tenant_acme", organization });
    journey = apply(journey, { type: "open_workspace", workspaceId: "workspace_acme" });
    journey = apply(journey, { type: "select_role", responsibility: "csm" });
    expect(journey.stage).toBe("empty_workbench");
    expect(journey.accounts).toEqual([]);

    journey = apply(journey, {
      type: "report_host_tools",
      hostId: "claude-code",
      tools: [{ provider: "hubspot", providerAccount: "portal-1" }],
    });
    expect(journey.bindings).toEqual([]);
    expect(journey.accounts).toEqual([]);
    journey = apply(journey, { type: "mark_admissible", provider: "hubspot" });
    journey = apply(journey, { type: "consent", provider: "hubspot" });
    journey = apply(journey, { type: "bind", provider: "hubspot", bindingId: "cb_hubspot" });
    journey = apply(journey, { type: "activate", provider: "hubspot" });
    expect(journey.bindings[0]).toMatchObject({ consent: true, hostId: "claude-code" });
    expect(journey.bindings[0]).not.toHaveProperty("token");

    journey = apply(journey, { type: "project_capabilities" });
    journey = apply(journey, {
      type: "ingest",
      records: [
        { source: "hubspot", externalId: "company_123" },
        { source: "salesforce", externalId: "001ABC" },
      ],
    });
    expect(journey.accounts).toEqual([]);
    journey = apply(journey, { type: "resolve_entities" });
    journey = apply(journey, { type: "unify_accounts", accountId: "account_acme" });
    expect(journey.accounts).toEqual([
      {
        accountId: "account_acme",
        sources: [
          { source: "hubspot", externalId: "company_123" },
          { source: "salesforce", externalId: "001ABC" },
        ],
      },
    ]);

    for (const type of ["assemble_context", "project_account_success", "open_portfolio", "open_account"]) {
      journey = apply(journey, { type });
    }
    journey = apply(journey, { type: "open_work", workId: "work_acme_renewal_2026" });
    journey = apply(journey, { type: "open_cross_domain" });
    journey = apply(journey, { type: "open_twin" });
    journey = apply(journey, { type: "propose", proposalId: "proposal-1" });
    expect(journey.execution).toBe("none");
    journey = apply(journey, { type: "resolve_capability", bindingId: "cb_hubspot" });
    journey = apply(journey, { type: "govern" });
    journey = apply(journey, { type: "approve", approvalId: "approval-1" });
    journey = apply(journey, { type: "dispatch" });
    journey = apply(journey, { type: "acknowledge_provider" });
    expect(executionMayProceedAsComplete(journey.execution)).toBe(false);
    journey = apply(journey, { type: "readback", matched: true });
    journey = apply(journey, { type: "promote" });
    journey = apply(journey, { type: "commit_spine" });
    journey = apply(journey, { type: "refresh_projection" });
    journey = apply(journey, { type: "resume_next_session" });

    expect(journey.stage).toBe("next_work");
    expect(journey.continuity).toEqual({ accountId: "account_acme", workId: "work_acme_renewal_2026" });
    expect(technicalAccountProjection(journey)).toEqual({
      projectionId: "technical-account-success",
      accountId: "account_acme",
      workId: "work_acme_renewal_2026",
    });
  });

  it("accepts Claude, Cursor, and ChatGPT as the login host and rejects an unknown host", () => {
    const started = apply(createAccountSuccessJourney(), { type: "sign_up", signupCase: "invited_user" });
    for (const hostId of ["claude-code", "claude-desktop", "cursor", "openai-chatgpt"]) {
      const result = advanceAccountSuccessJourney(
        started,
        { type: "verify_identity", authority: "one_access", principalId: "person-1", hostId },
        hosts
      );
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.journey.loginHostId).toBe(hostId);
    }
    expect(
      advanceAccountSuccessJourney(
        started,
        { type: "verify_identity", authority: "one_access", principalId: "person-1", hostId: "chatgpt" },
        hosts
      ).ok
    ).toBe(false);
  });

  it("does not let discovery, a proposal, or an unreconciled provider call finish the journey", () => {
    let journey = createAccountSuccessJourney();
    journey = apply(journey, { type: "sign_up", signupCase: "existing_organization" });
    journey = apply(journey, { type: "verify_identity", authority: "one_access", principalId: "person-1", hostId: "cursor" });
    expect(advanceAccountSuccessJourney(journey, { type: "select_role", responsibility: "tam" }, hosts).ok).toBe(false);
    journey = apply(journey, { type: "establish_tenant", tenantId: "tenant_acme", organization });
    journey = apply(journey, { type: "open_workspace", workspaceId: "workspace_acme" });
    journey = apply(journey, { type: "select_role", responsibility: "tam" });
    const discovered = advanceAccountSuccessJourney(
      journey,
      {
        type: "report_host_tools",
        hostId: "openai-chatgpt",
        tools: [{ provider: "hubspot", providerAccount: "portal-1", token: "must-not-be-kept" }],
      },
      hosts
    );
    expect(discovered.ok).toBe(false);
    expect(journey.stage).toBe("empty_workbench");
    expect(advanceAccountSuccessJourney(journey, { type: "bind", provider: "hubspot", bindingId: "cb" }, hosts).ok).toBe(false);
    expect(organizationBoundary({ companyName: "Acme" })).toBeNull();
    expect(EMPTY_ACCOUNT_SUCCESS_HOME.title).toBe("No customer context yet");
    expect(CONNECTED_LOVABLE_PROJECT.editorUrl).toContain(CONNECTED_LOVABLE_PROJECT.id);
  });
});
