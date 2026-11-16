"use client";

import Link from "next/link";
import useSWR from "swr";
import { Banner, Button, Panel } from "@spineworkspace/design-system/primitives";
import { parsePersonalActivationEvidence } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

export interface PersonalIntakeReference {
  activationId: string;
  workId: string;
}

async function readIntake(scope: string, reference: PersonalIntakeReference) {
  const response = await fetch(`/api/v1/personal-activation/${reference.activationId}`, {
    headers: { [BOARD_SCOPE_HEADER]: scope },
    cache: "no-store",
  });
  const value: unknown = await response.json();
  const evidence =
    value &&
    typeof value === "object" &&
    "scope" in value &&
    value.scope === scope &&
    "data" in value
      ? parsePersonalActivationEvidence(value.data)
      : null;
  if (
    !response.ok ||
    !evidence ||
    evidence.activations.length !== 1 ||
    evidence.activations[0].id !== reference.activationId ||
    evidence.activations[0].workId !== reference.workId
  ) {
    throw new Error(
      "This Work and its intake receipt could not be verified for your current session."
    );
  }
  return evidence.activations[0];
}

/** Read the current private owner again when returning to Twin. Never enqueue or execute here. */
export function PersonalIntakeReadback({
  scope,
  reference,
}: {
  scope: string;
  reference: PersonalIntakeReference;
}) {
  const { data, error, isLoading, isValidating, mutate } = useSWR(
    ["personal-intake-work", scope, reference.activationId, reference.workId],
    () => readIntake(scope, reference),
    { shouldRetryOnError: false }
  );
  return (
    <Panel
      title="Resume personal company Work"
      description="Your existing Work and independently read company intake receipt."
    >
      {isLoading ? <p role="status" className="text-sm leading-6 text-muted-foreground">Reading the current Work and intake receipt…</p> : null}
      {error ? (
        <Banner variant="warning" title="Work readback unavailable">
          {error.message}
        </Banner>
      ) : null}
      {data && !error ? (
        <div className="space-y-2 text-sm leading-6">
          <p>Work {data.workId}</p>
          <p>Company {data.companyId}</p>
          <p role="status">
            {data.receipt
              ? "Canonical receipt verified. Continuing the same Work."
              : "Intake is not yet verified. The same Work is retained."}
          </p>
          {data.receipt ? (
            <p className="break-all text-sm leading-6">
              {data.receipt.canonicalId} · canonical version {data.receipt.entityVersion} ·
              projection version {data.receipt.projectionVersion}
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          disabled={isValidating}
          onClick={() => void mutate().catch(() => null)}
        >
          Refresh intake receipt
        </Button>
        <Button asChild variant="link" className="h-auto px-0">
          <Link href={`/integrate/activate?${new URLSearchParams({ workId: reference.workId })}`}>
            Open Activation
          </Link>
        </Button>
      </div>
    </Panel>
  );
}
