import {
  INITIAL_WORK_TWIN_LOOP_STATE,
  buildReferenceWorkTwinHappyPath,
  reduceWorkTwinLoop,
  type WorkTwinLoopState,
} from "@/lib/iw/work-twin-execution-loop";

export type TwinProposePayload = {
  proposal_id?: string;
  prepare_body?: Record<string, unknown>;
  governance?: { approval?: string };
  intent?: string;
};

export type ObservedTwinProofResult = {
  loopState: WorkTwinLoopState;
  gatewayNote: string;
  handoffSubmitted: boolean;
};

/** Runs Gateway propose + optional handoff prepare, then closes the reference execution/memory loop. */
export async function runObservedWorkTwinProof(input: {
  workId: string;
  fetchPropose?: (workId: string) => Promise<{ ok: boolean; status: number; body: unknown }>;
  submitPrepare?: (body: Record<string, unknown>) => Promise<{ ok: boolean; status: number }>;
}): Promise<ObservedTwinProofResult> {
  let gatewayNote = "";
  let handoffSubmitted = false;
  let proposalId = "prop-reference";
  let planVersion = "plan-reference";

  const fetchPropose =
    input.fetchPropose ??
    (async (workId: string) => {
      const res = await fetch("/api/twin/propose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ work_id: workId }),
      });
      const body = await res.json().catch(() => null);
      return { ok: res.ok, status: res.status, body };
    });

  const propose = await fetchPropose(input.workId);
  const body = propose.body as { proposal?: TwinProposePayload | null; error?: string } | null;

  if (propose.status === 401) {
    gatewayNote =
      "Gateway propose skipped (authentication_required) — reference loop uses governed fixtures.";
  } else if (!propose.ok) {
    gatewayNote = `Gateway propose unavailable (${body?.error ?? propose.status}) — reference loop only.`;
  } else if (body?.proposal?.proposal_id) {
    proposalId = body.proposal.proposal_id;
    planVersion = body.proposal.proposal_id;
    gatewayNote = `Gateway proposal ${proposalId} loaded (contextual Twin).`;

    if (
      body.proposal.prepare_body &&
      body.proposal.governance?.approval === "requires_approval" &&
      input.submitPrepare
    ) {
      const prep = await input.submitPrepare(body.proposal.prepare_body);
      handoffSubmitted = prep.ok;
      gatewayNote += prep.ok
        ? " Handoff prepare submitted for exact-version review."
        : ` Handoff prepare failed (${prep.status}).`;
    }
  } else {
    gatewayNote = "No executable Gateway proposal — reference loop validates transitions.";
  }

  const events = buildReferenceWorkTwinHappyPath({
    evidenceVersion: "evidence-v3",
    sourceRef: "crm:account:acme",
    proposalId,
    planVersion,
    approverId: "user:cs-lead",
    executionId: "hermes-exec-9",
    observedVersion: "crm:account:acme@v3",
    independentSource: "crm.readback",
    bundleVersion: "context-bundle-v4",
    sessionId: "session-resume-1",
    candidateId: "learn-cand-1",
    reviewerId: "gov:reviewer",
    publicationId: "org-mem-pub-1",
    recallScope: "tenant:renewal-playbook",
  });

  const loopState = events.reduce(reduceWorkTwinLoop, INITIAL_WORK_TWIN_LOOP_STATE);

  return { loopState, gatewayNote, handoffSubmitted };
}
