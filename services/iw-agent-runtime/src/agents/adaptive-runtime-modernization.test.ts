import { describe, expect, it } from "vitest";
import {
  computeSemanticSchemaAlignment,
  evaluateSemanticTriage,
  redactSchemaCandidate,
  resolveCanonicalSemanticGroup,
  synthesizeCollaborationBrief,
  synthesizeLearnedProfilePatch,
  type TuningRun,
} from "./adaptive-intelligence-core";

describe("Universal Adaptive Runtime Modernization — Schema, Triage, Collaboration & Autotuner", () => {
  it("aligns provider-agnostic schema fields, infers BridgeKeys, and flags lossy unit conversions", () => {
    const { sanitized, redactionsApplied } = redactSchemaCandidate({
      CustomerId: "string",
      opportunity_id: "string",
      acv_cents: "integer",
      CompanyName: "string",
      StageName: "string",
      api_secret: "sk-live-1234567890abcdef123456",
    });

    expect(redactionsApplied).toBe(1);
    expect(sanitized.api_secret).toBe("[REDACTED_CREDENTIAL_FIELD]");

    const canonicalFields = ["account_id", "linked_deal_id", "arr", "account_name", "stage"];
    const alignment = computeSemanticSchemaAlignment(Object.keys(sanitized), canonicalFields);

    expect(alignment.overlap).toEqual(expect.arrayContaining(canonicalFields));
    expect(alignment.overlapRatio).toBe(1);
    expect(alignment.bridgeKeyMappings).toEqual({
      CustomerId: "account_id",
      opportunity_id: "linked_deal_id",
    });
    expect(alignment.lossyWarnings.some((w) => w.includes("cents"))).toBe(true);
    expect(resolveCanonicalSemanticGroup("hospital_name")?.canonical).toBe("account_name");
  });

  it("redacts secrets before triage, extracts BridgeKeys, computes 5D scores, and enforces fail-safe review_required on low confidence", () => {
    const highSignal = evaluateSemanticTriage(
      "Signal alert: NRR dropped 8% on account:acc-990 and deal:opp-441;Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMifQ.sig",
      { linked_ticket_id: "tkt-500" }
    );

    expect(highSignal.redactionsApplied).toBe(1);
    expect(highSignal.sanitizedContent).toContain("[REDACTED_CREDENTIAL]");
    expect(highSignal.sanitizedContent).not.toContain("eyJhbGci");
    expect(highSignal.route).toBe("signal");
    expect(highSignal.bridgeKeys).toEqual({
      account_id: "account:acc-990",
      linked_deal_id: "deal:opp-441",
      linked_ticket_id: "tkt-500",
    });
    expect(highSignal.dimensions.entityLinkage).toBeGreaterThanOrEqual(0.9);
    // Because redaction occurred, review_required is enforced
    expect(highSignal.review_required).toBe(true);

    // Ambiguous / offline note without intent or BridgeKeys must be low_confidence + review_required=true
    const ambiguous = evaluateSemanticTriage("general note from sync");
    expect(ambiguous.confidence_state).toBe("low_confidence");
    expect(ambiguous.review_required).toBe(true);
  });

  it("synthesizes structured CollaborationBrief with decisions, commitments, risks, open questions, and evidence_refs", () => {
    const brief = synthesizeCollaborationBrief("Q4 Enterprise Renewal & Incident Review", [
      {
        from: "agent:account_success",
        to: "agent:product_service",
        message:
          "We agreed to prioritize account:acc-77 renewal recovery tied to kpi:grr. There is a major churn risk if latency on ticket:inc-12 is not resolved.",
        sent_at: "2026-10-17T10:00:00.000Z",
      },
      {
        from: "agent:product_service",
        to: "agent:account_success",
        message:
          "Engineering will deploy the hotfix for deal:opp-88 by tomorrow. Do we need legal sign-off on the SLA credit?",
        sent_at: "2026-10-17T10:01:00.000Z",
      },
    ]);

    expect(brief.decisions).toHaveLength(1);
    expect(brief.commitments).toHaveLength(1);
    expect(brief.risks).toHaveLength(1);
    expect(brief.open_questions).toHaveLength(1);
    expect(brief.evidence_refs).toEqual(
      expect.arrayContaining(["account:acc-77", "kpi:grr", "ticket:inc-12", "deal:opp-88"])
    );
    expect(brief.confidence_state).toBe("high_confidence");
  });

  it("produces staged, versioned LearnedProfilePatch with observational_verified evidence class", () => {
    const runs: TuningRun[] = [
      {
        id: "run-1",
        tenant_id: "tenant-sales-org",
        user_id: "usr-ae-1",
        target: "profile",
        feedback: "Keep executive bullet brief format with bottom-line ARR impact",
        outcome: "better",
        observational_evidence: {
          work_id: "work-101",
          kpi_id: "kpi-win-rate",
          before_value: 24,
          after_value: 29,
          observed_delta: 5,
          evidence_class: "observational_verified",
        },
        applied_at: "2026-10-17T12:00:00.000Z",
      },
    ];

    const patch = synthesizeLearnedProfilePatch({
      tenantId: "tenant-sales-org",
      userId: "usr-ae-1",
      target: "profile",
      runs,
      currentVersion: 2,
    });

    expect(patch.version).toBe(3);
    expect(patch.previous_version).toBe(2);
    expect(patch.governance_state).toBe("staging");
    expect(patch.evidence_class).toBe("observational_verified");
    expect(patch.preferred_format).toBe("concise_bullet_brief");
    expect(patch.preferred_tone).toBe("executive_direct");
    expect(patch.evidence_run_ids).toEqual(["run-1"]);
  });
});
