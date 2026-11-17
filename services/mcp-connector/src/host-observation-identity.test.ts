import { describe, expect, it } from "vitest";
import { hostObservationEnvelope } from "./host-observation";

const actor = {
  tenant_id: "tenant-fixture",
  user_id: "person-fixture",
  workspace_id: "workspace-fixture",
  roles: ["Member"],
};

const input = {
  content_type: "external_signal",
  title: "Fixture pull request observed by a host",
  body: "Fixture summary only.",
  host: "hermes",
  provider: "github",
  provider_object_type: "pull_request",
  provider_object_id: "fixture-org/fixture-repo#1",
  capability_id: "repo.pr.read",
  observed_at: "2026-11-17T09:41:42.000Z",
  evidence_refs: ["https://example.test/pull/1"],
  observation: { consent: true, state: "OPEN" },
};

describe("host observation identities", () => {
  it("carries the verified host and submitting OAuth client from the token, and the person as initiator", () => {
    const envelope = hostObservationEnvelope(input, { ...actor, host_adapter: "hermes", oauth_client_id: "dyn_fixtureclient" });
    expect(envelope.metadata).toMatchObject({
      host: "hermes",
      oauth_client_id: "dyn_fixtureclient",
      actor_id: "person-fixture",
      workspace_id: "workspace-fixture",
    });
    expect(envelope.payload).toMatchObject({ _host: "hermes", reported_host: "hermes" });
  });

  it("never turns a reported host label into a verified host", () => {
    const envelope = hostObservationEnvelope(input, actor);
    expect(envelope.metadata).toMatchObject({ host: null, oauth_client_id: null, actor_id: "person-fixture" });
    expect(envelope.payload).toMatchObject({ _host: null, reported_host: "hermes" });
  });

  it("rejects a reported host that contradicts the verified host", () => {
    expect(() =>
      hostObservationEnvelope({ ...input, host: "claude-code" }, { ...actor, host_adapter: "hermes", oauth_client_id: "dyn_fixtureclient" })
    ).toThrow("host_identity_mismatch");
  });
});
