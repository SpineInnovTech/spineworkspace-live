"use client";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import useSWR from "swr";
import { Banner, Button, Panel } from "@spineworkspace/design-system/primitives";
import { ConsoleInput, ConsoleSelect } from "@/components/console/console-fields";
import {
  parsePersonalActivationEvidence,
  type PersonalActivation as Activation,
} from "@spineworkspace/contracts";
import { twinHomeHref } from "@/lib/console-navigation";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
const errors: Record<string, string> = {
  owned_active_work_required: "Choose active Work that you own in this workspace.",
  personal_activation_not_found: "This personal activation or its grant is no longer available.",
  personal_intake_readback_unavailable:
    "Canonical intake could not be read back. Queued data is not verified yet.",
  workspace_scope_changed: "Your workspace changed. Reload before continuing.",
};
async function request(scope: string, path = "", body?: Record<string, unknown>) {
  const response = await fetch(`/api/v1/personal-activation${path}`, {
    method: body ? "POST" : "GET",
    headers: { [BOARD_SCOPE_HEADER]: scope, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const value: unknown = await response.json();
  const error =
    value && typeof value === "object" && "error" in value && typeof value.error === "string"
      ? value.error
      : "";
  const data =
    value &&
    typeof value === "object" &&
    "scope" in value &&
    value.scope === scope &&
    "data" in value
      ? parsePersonalActivationEvidence(value.data)
      : null;
  if (!response.ok || !data)
    throw new Error(
      errors[error] ??
        "Personal company intake is unavailable. Refresh your connection and try again."
    );
  return data;
}
async function readGrants(scope: string) {
  const response = await fetch("/api/v1/integration-manager/hubspot-company-grants", {
    headers: { [BOARD_SCOPE_HEADER]: scope },
    cache: "no-store",
  });
  const raw: unknown = await response.json();
  if (
    !response.ok ||
    !raw ||
    typeof raw !== "object" ||
    !("grants" in raw) ||
    !Array.isArray(raw.grants)
  )
    throw new Error("Personal company grants are unavailable.");
  return raw.grants.map((grant: unknown) => {
    if (
      !grant ||
      typeof grant !== "object" ||
      !("grantId" in grant) ||
      typeof grant.grantId !== "string" ||
      !("companyId" in grant) ||
      typeof grant.companyId !== "string"
    )
      throw new Error("Personal company grants are incomplete.");
    return { grantId: grant.grantId, companyId: grant.companyId };
  });
}
export function PersonalActivation({
  scope,
  initialWorkId = "",
  initialGrantId = "",
}: {
  scope: string;
  initialWorkId?: string;
  initialGrantId?: string;
}) {
  const runs = useSWR(["personal-activation", scope], () => request(scope), {
      shouldRetryOnError: false,
    }),
    grants = useSWR(["personal-activation-grants", scope], () => readGrants(scope), {
      shouldRetryOnError: false,
    });
  const [workId, setWorkId] = useState(initialWorkId),
    [grantId, setGrantId] = useState(initialGrantId),
    [selected, setSelected] = useState<Activation | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<string>();
  const inFlight = useRef(false);
  async function act(path: string, body?: Record<string, unknown>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(undefined);
    setSelected(null);
    try {
      const result = await request(scope, path, body);
      const candidate = result.activations[0];
      if (!candidate) throw new Error("The activation was not returned.");
      if (body && !path && (candidate.workId !== body.workId || candidate.grantId !== body.grantId))
        throw new Error("The returned intake does not match your company grant and Work.");
      const independent = body ? await request(scope, `/${candidate.id}`) : result;
      if (
        independent.activations.length !== 1 ||
        independent.activations[0].id !== candidate.id ||
        independent.activations[0].workId !== candidate.workId
      )
        throw new Error("The independent read did not confirm the same Work.");
      setSelected(independent.activations[0]);
      await runs.mutate();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The intake outcome is unknown.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void act("", { grantId, workId: workId.trim() });
  }
  const data = runs.error ? undefined : runs.data;
  return (
    <Panel
      title="Activate a personal company connection"
      description="Import one company using your own grant and retain the same Work. Your connection stays private."
    >
      <div className="space-y-3">
        <p className="text-sm leading-6 text-muted-foreground">
          HubSpot company intake is supported here. Other personal providers remain
          authorization-only until their data owner is implemented. This does not save shared
          workspace activation settings.
        </p>
        {runs.error || grants.error ? (
          <Banner variant="warning" title="Personal activation unavailable">
            {String((runs.error ?? grants.error)?.message ?? "Refresh to try again.")}
          </Banner>
        ) : null}
        {error ? (
          <Banner variant="warning" title="Intake needs attention">
            {error}
          </Banner>
        ) : null}
        {!runs.error && !grants.error && grants.data?.length ? (
          <form className="space-y-2" onSubmit={start}>
            <label className="grid gap-1 text-sm leading-6">
              Your company grant
              <ConsoleSelect
                required
                value={grantId}
                onChange={(event) => setGrantId(event.target.value)}
                disabled={busy}
                className="mt-0"
              >
                <option value="">Choose a company</option>
                {grants.data.map((grant) => (
                  <option key={grant.grantId} value={grant.grantId}>
                    Company {grant.companyId}
                  </option>
                ))}
              </ConsoleSelect>
            </label>
            <label className="grid gap-1 text-sm leading-6">
              Existing Work reference
              <ConsoleInput
                required
                maxLength={240}
                value={workId}
                onChange={(event) => setWorkId(event.target.value)}
                disabled={busy}
                className="mt-0"
              />
            </label>
            <Button disabled={busy || !workId.trim() || !grantId}>
              Start or resume personal intake
            </Button>
          </form>
        ) : !grants.error && grants.data?.length === 0 ? (
          <p>
            No personal company grants.{" "}
            <Button asChild variant="link" className="h-auto px-0">
              <Link href="/integrate">Connect a tool and choose a company</Link>
            </Button>
          </p>
        ) : null}
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => {
            setSelected(null);
            void Promise.allSettled([runs.mutate(), grants.mutate()]);
          }}
        >
          Refresh personal runs
        </Button>
        {data?.activations.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card p-4 shadow-sm"
          >
            <span className="text-sm leading-6">
              Company {item.companyId} · Work {item.workId} · {item.state.replaceAll("_", " ")}
            </span>
            <Button variant="outline" disabled={busy} onClick={() => void act(`/${item.id}`)}>
              Inspect intake
            </Button>
          </div>
        ))}
        {selected && data?.activations.some((item) => item.id === selected.id) && !grants.error ? (
          <div className="space-y-2 rounded-lg border border-border bg-card p-4 shadow-sm">
            <p className="text-sm leading-6">
              Work {selected.workId} · Company {selected.companyId}
            </p>
            <p role="status" className="text-sm leading-6">
              {selected.state === "verified"
                ? "Canonical receipt verified. The same Work can resume."
                : `Intake ${selected.state.replaceAll("_", " ")}. Canonical persistence is not yet verified.`}
            </p>
            {selected.receipt ? (
              <p className="break-all text-sm leading-6">
                {selected.receipt.canonicalId} · canonical version {selected.receipt.entityVersion}{" "}
                · projection version {selected.receipt.projectionVersion}
              </p>
            ) : (
              <Button
                disabled={busy || selected.state === "queued"}
                onClick={() => void act(`/${selected.id}/intake`, {})}
              >
                Import or retry this company
              </Button>
            )}
            <Button asChild variant="link" className="h-auto px-0">
              <Link href={twinHomeHref({ workId: selected.workId, personalActivationId: selected.id })}>
                Open Twin in the Workbench
              </Link>
            </Button>
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
