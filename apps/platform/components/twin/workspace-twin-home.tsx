"use client";
import Link from "next/link";
import { PersonalContinuityPanel } from "./personal-continuity-panel";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Banner, Button, Panel, Textarea } from "@spineworkspace/design-system/primitives";
import { ConsoleSelect, consoleRecordTitleClass } from "@/components/console/console-fields";
import type {
  WorkspaceTwinAnswer,
  WorkspaceTwinPlan,
  WorkspaceTwinSignals,
} from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";
import {
  parseTwinOutput,
  twinProposalId,
  type TwinScope,
  type TwinOperation,
  type TwinInput,
} from "@/lib/workspace-twin";
const base = "/api/v1/workspace-twin";
class TwinFailure extends Error {
  constructor(
    readonly status: number,
    readonly code?: string
  ) {
    super("Twin request unavailable");
  }
}
function actor(scope: string): TwinScope {
  const parts: unknown = JSON.parse(decodeURIComponent(scope));
  if (
    !Array.isArray(parts) ||
    parts.length !== 3 ||
    !parts.every((value) => typeof value === "string" && value)
  )
    throw new Error("Invalid current scope");
  return { tenantId: parts[0], workspaceId: parts[1], principalId: parts[2] };
}
async function read(
  scope: string,
  operation: TwinOperation,
  signal: AbortSignal,
  body?: TwinInput
) {
  const response = await fetch(`${base}/${operation}`, {
    method: body ? "POST" : "GET",
    credentials: "same-origin",
    cache: "no-store",
    signal,
    headers: {
      [BOARD_SCOPE_HEADER]: scope,
      ...(body ? { "content-type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) {
    const problem: unknown = await response.json().catch(() => null);
    throw new TwinFailure(
      response.status,
      problem &&
        typeof problem === "object" &&
        "error" in problem &&
        problem.error === "twin_domain_evidence_not_supported"
        ? problem.error
        : undefined
    );
  }
  const envelope: unknown = await response.json();
  if (
    !envelope ||
    typeof envelope !== "object" ||
    !("scope" in envelope) ||
    envelope.scope !== scope ||
    !("data" in envelope)
  )
    throw new TwinFailure(503);
  const data = parseTwinOutput(operation, envelope.data, actor(scope));
  if (!data) throw new TwinFailure(503);
  return data;
}
function message(error: unknown, action: boolean) {
  if (error instanceof TwinFailure && error.code === "twin_domain_evidence_not_supported")
    return "Business evidence is not yet available with domain-restricted access. You can ask about text you supply or prepare a text-only proposal. Workspace memory is not used.";
  if (error instanceof TwinFailure && [401, 403].includes(error.status))
    return "Your current access does not permit this request. Sign in or review domain access before continuing.";
  if (error instanceof TwinFailure && error.status === 409)
    return "The selected Work context, runtime activation or request has changed. Review your context and model routing before continuing.";
  if (error instanceof TwinFailure && error.status === 404)
    return "This proposal is not complete or is unavailable to you in this workspace.";
  return action
    ? "No completed result was confirmed. Closing this page does not cancel service work. No automatic retry was made."
    : "Current evidence is unavailable. Previous results have been hidden; refresh to check again.";
}
type Pending = { input: Extract<TwinInput, { objective: string }>; id: string };
export function WorkspaceTwinHome(props: {
  authorityPanel: ReactNode;
  links: Array<{ label: string; href: string }>;
  canUseRuntime: boolean;
  initialPlanId?: string;
  invalidPlan?: boolean;
}) {
  const scope = useBoardScope();
  const [personal, setPersonal] = useState(false);
  if (!scope || !props.canUseRuntime)
    return (
      <Banner variant="warning" title="Twin unavailable">
        A current authorized workspace is required.
      </Banner>
    );
  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2">
        <Button
          variant={personal ? "outline" : "default"}
          onClick={() => setPersonal(false)}
          aria-pressed={!personal}
        >
          Workspace reasoning
        </Button>
        <Button
          variant={personal ? "default" : "outline"}
          onClick={() => setPersonal(true)}
          aria-pressed={personal}
        >
          Personal continuity
        </Button>
      </div>
      {personal ? (
        <PersonalContinuityPanel key={scope} scope={scope} />
      ) : (
        <WorkspaceTwinSession key={scope} scope={scope} {...props} />
      )}
    </>
  );
}
function WorkspaceTwinSession({
  scope,
  initialPlanId,
  invalidPlan,
  authorityPanel,
  links,
}: {
  scope: string;
  initialPlanId?: string;
  invalidPlan?: boolean;
  authorityPanel: ReactNode;
  links: Array<{ label: string; href: string }>;
}) {
  const [records, setRecords] = useState<WorkspaceTwinSignals | null>(null),
    [entity, setEntity] = useState("");
  const [objective, setObjective] = useState(""),
    [answer, setAnswer] = useState<WorkspaceTwinAnswer | null>(null),
    [plan, setPlan] = useState<WorkspaceTwinPlan | null>(null);
  const [pending, setPending] = useState<Pending | null>(null),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [denied, setDenied] = useState(false);
  const [savedLink, setSavedLink] = useState<string | null>(null);
  const active = useRef<AbortController | null>(null),
    mounted = useRef(false);
  const alive = (controller: AbortController) =>
    mounted.current && !controller.signal.aborted && active.current === controller;
  const clearEvidence = () => {
    setRecords(null);
    setEntity("");
    setAnswer(null);
    setPlan(null);
    setSavedLink(null);
  };
  const refresh = useCallback(async () => {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setNotice("");
    setRecords(null);
    setEntity("");
    setAnswer(null);
    setPlan(null);
    setSavedLink(null);
    try {
      let evidenceUnavailable = false;
      try {
        const evidence = await read(
          scope,
          "signals",
          AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)])
        );
        if (!alive(controller)) return;
        if (!("signals" in evidence)) throw new TwinFailure(503);
        setRecords(evidence);
      } catch (error) {
        if (error instanceof TwinFailure && [401, 403].includes(error.status)) throw error;
        evidenceUnavailable = true;
        if (alive(controller)) setNotice(message(error, false));
      }
      if (!alive(controller)) return;
      setDenied(false);
      if (invalidPlan) {
        setNotice("This proposal link is invalid. No proposal has been assumed.");
        return;
      }
      if (initialPlanId) {
        const saved = await read(
          scope,
          `plans/${initialPlanId}`,
          AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)])
        );
        if (!alive(controller)) return;
        if (!("proposal" in saved)) throw new TwinFailure(503);
        setPlan(saved);
        setSavedLink(window.location.pathname + window.location.search);
        setNotice(
          evidenceUnavailable
            ? "Saved proposal independently read. Business evidence is currently unavailable; no action has been executed."
            : "Saved proposal independently read. No action has been executed."
        );
      }
    } catch (error) {
      if (!alive(controller)) return;
      clearEvidence();
      setNotice(message(error, false));
      setDenied(error instanceof TwinFailure && [401, 403].includes(error.status));
    } finally {
      if (active.current === controller) {
        active.current = null;
        if (mounted.current) setBusy(false);
      }
    }
  }, [scope, initialPlanId, invalidPlan]);
  useEffect(() => {
    mounted.current = true;
    void refresh();
    return () => {
      mounted.current = false;
      active.current?.abort();
      active.current = null;
    };
  }, [refresh]);
  async function submit(kind: "ask" | "assign", retry = false) {
    if (active.current || denied) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setNotice("");
    setAnswer(null);
    setPlan(null);
    setSavedLink(null);
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(95_000)]);
    try {
      if (kind === "ask") {
        const value = await read(scope, "ask", signal, {
          query: objective.trim(),
          ...(entity ? { entity_id: entity } : {}),
        });
        if (!alive(controller)) return;
        if (!("response" in value)) throw new TwinFailure(503);
        setAnswer(value);
        setNotice(
          "Answer received for this page. It is not saved as a Work item or an executed action."
        );
        return;
      }
      const command: Pending =
        retry && pending
          ? pending
          : {
              input: {
                objective: objective.trim(),
                request_key: crypto.randomUUID(),
                ...(entity ? { context: { focus: { entityId: entity } } } : {}),
              },
              id: "",
            };
      if (!command.id) command.id = await twinProposalId(actor(scope), command.input.request_key);
      if (!alive(controller)) return;
      setPending(command);
      let acknowledged: WorkspaceTwinPlan | null = null;
      if (retry) {
        try {
          const existing = await read(scope, `plans/${command.id}`, signal);
          if ("proposal" in existing) acknowledged = existing;
        } catch (error) {
          if (!(error instanceof TwinFailure && error.status === 404)) throw error;
        }
      }
      if (!acknowledged) {
        const result = await read(scope, "assign", signal, command.input);
        if (!("proposal" in result) || result.planId !== command.id) throw new TwinFailure(503);
        acknowledged = result;
      }
      const verified = await read(scope, `plans/${command.id}`, signal);
      if (!alive(controller)) return;
      if (!("proposal" in verified) || JSON.stringify(verified) !== JSON.stringify(acknowledged))
        throw new TwinFailure(503);
      setPlan(verified);
      setPending(null);
      const url = new URL(window.location.href);
      url.searchParams.set("twinProposalId", verified.planId);
      setSavedLink(url.pathname + url.search);
      window.history.replaceState(window.history.state, "", url);
      setNotice("Proposal saved and independently verified. It has no execution authority.");
    } catch (error) {
      if (!alive(controller)) return;
      setAnswer(null);
      setPlan(null);
      setSavedLink(null);
      setNotice(message(error, true));
      if (error instanceof TwinFailure && [401, 403].includes(error.status)) {
        clearEvidence();
        setDenied(true);
      }
    } finally {
      if (active.current === controller) {
        active.current = null;
        if (mounted.current) setBusy(false);
      }
    }
  }
  const enabled =
    !busy && !denied && objective.trim().length >= 3 && objective.length <= 8000 && !pending;
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)]">
      <div className="space-y-5">
        <Panel
          title="What should we work on?"
          description="Ask a question or prepare a saved proposal using the current workspace runtime."
        >
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (enabled) void submit("ask");
            }}
          >
            <label className="grid gap-2 text-sm leading-6">
              Your objective for Twin
              <Textarea
                aria-label="Your objective for Twin"
                value={objective}
                maxLength={8000}
                rows={4}
                onChange={(event) => setObjective(event.target.value)}
                disabled={busy || denied || !!pending}
                placeholder="Describe an objective, evidence to consider or a question…"
              />
            </label>
            <label className="grid gap-2 text-sm leading-6">
              Business context
              <ConsoleSelect
                aria-label="Business context"
                value={entity}
                onChange={(event) => setEntity(event.target.value)}
                disabled={busy || denied || !!pending || !records}
              >
                <option value="">No business record selected</option>
                {records?.signals.map((row) => (
                  <option key={row.id} value={row.entityId}>
                    {row.label} · {row.entityType} · version {row.version}
                  </option>
                ))}
              </ConsoleSelect>
            </label>
            <p className="text-sm leading-6 text-muted-foreground">
              Records come from canonical admissions in this workspace. Access is checked again when
              you submit. Text you supply remains user context.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={!enabled}>
                Ask Twin
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!enabled}
                onClick={() => void submit("assign")}
              >
                Prepare saved proposal
              </Button>
            </div>
          </form>
          {busy ? (
            <p role="status" className="mt-3 text-sm leading-6">
              Checking the workspace service…
            </p>
          ) : null}
          {notice ? (
            <p role="status" className="mt-3 text-sm leading-6">
              {notice}
            </p>
          ) : null}
          {pending ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={busy || denied}
                onClick={() => void submit("assign", true)}
              >
                Check or retry same proposal
              </Button>
              <Button
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  setPending(null);
                  setObjective("");
                  setEntity("");
                  setNotice(
                    "The previous request may still exist. A new objective is separate and does not cancel it."
                  );
                }}
              >
                Start separate objective
              </Button>
            </div>
          ) : null}
        </Panel>
        {answer ? (
          <Panel
            title="Twin answer"
            description="Current response only; no saved Work or execution claim."
          >
            <p className="whitespace-pre-wrap text-sm leading-6">{answer.response}</p>
            {answer.citations.length ? (
              <details className="mt-4 text-sm leading-6">
                <summary>Evidence references</summary>
                <ul>
                  {answer.citations.map((citation, index) => (
                    <li key={index}>{citation}</li>
                  ))}
                </ul>
              </details>
            ) : null}
          </Panel>
        ) : null}
        {plan ? (
          <Panel
            title="Saved proposal"
            description="Read independently from the owning service. A proposal does not approve or execute actions."
          >
            <p className="whitespace-pre-wrap text-sm leading-6">{plan.proposal.text}</p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Created {plan.createdAt} · policy revision {plan.policyRevision}
            </p>
            <p className="break-all font-mono text-sm leading-6">Proposal {plan.planId}</p>
            {savedLink ? (
              <Button asChild variant="link" className="mt-3 h-auto px-0">
                <Link href={savedLink} prefetch={false}>Reopen saved proposal</Link>
              </Button>
            ) : null}
          </Panel>
        ) : null}
        <Panel
          title="Workspace evidence"
          actions={
            <Button variant="outline" size="sm" disabled={busy} onClick={() => void refresh()}>
              Refresh evidence
            </Button>
          }
        >
          {records ? (
            <p className="text-sm leading-6">
              {records.signals.length
                ? `${records.signals.length} admitted records in this bounded window.`
                : "No admitted records were returned in this workspace window."}{" "}
              {records.truncated ? "More records exist outside this window." : ""} Checked{" "}
              {records.observedAt}. This read performs no inference.
            </p>
          ) : (
            <p className="text-sm leading-6">Evidence has not been confirmed. No empty result is assumed.</p>
          )}
          <p className="mt-3 text-sm leading-6">
            Saved proposals reopen by their exact link. Existing governed Work readback remains
            above when you arrive with a Work reference.
          </p>
        </Panel>
      </div>
      <aside className="space-y-5" aria-label="Twin access and setup">
        <Panel title="Runtime setup">
          <p className="text-sm leading-6">
            An admitted model route is required for answers. Saved proposals also require the
            planner contributor. Domain access and current Work context still apply.
          </p>
          <div className="mt-3 flex flex-col items-start gap-2 text-sm leading-6">
            <Button asChild variant="link" className="h-auto px-0">
              <Link href="/intelligence/routing">Review model routing</Link>
            </Button>
            <Button asChild variant="link" className="h-auto px-0">
              <Link href="/intelligence/twin/agents">Review contributors</Link>
            </Button>
            {links.map((link) => (
              <Button asChild key={link.href} variant="link" className="h-auto px-0">
                <Link href={link.href}>{link.label}</Link>
              </Button>
            ))}
          </div>
        </Panel>
        <details>
          <summary className={`cursor-pointer ${consoleRecordTitleClass}`}>
            Inspect authority and domain access
          </summary>
          {authorityPanel}
        </details>
      </aside>
    </div>
  );
}
