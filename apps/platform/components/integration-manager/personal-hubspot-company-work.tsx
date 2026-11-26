"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Banner, Button } from "@spineworkspace/design-system/primitives";
import { ConsoleInput, ConsoleTextarea, consoleRecordClass, consoleRecordTitleClass } from "@/components/console/console-fields";
import { twinHomeHref } from "@/lib/console-navigation";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

interface WorkPlan {
  work: { id: string; title: string };
  planId: string;
  decisionId: string;
  description: string;
}

async function request<T>(path: string, scope: string, body: Record<string, string>): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    cache: "no-store",
    headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: scope },
    body: JSON.stringify(body),
  });
  const payload = await response.json();
  if (response.ok) return payload as T;
  switch (payload?.error) {
    case "company_intake_required":
      throw new Error("Import the company and wait for it to reach the workspace before preparing an update.");
    case "work_not_found":
      throw new Error("Choose Work you own in this workspace.");
    case "work_not_active":
      throw new Error("This Work is no longer active.");
    case "work_plan_already_executed":
      throw new Error("This plan already has an execution receipt.");
    case "company_execution_unavailable":
      throw new Error("The company update service is unavailable for this grant.");
    case "company_grant_not_found":
      throw new Error("This company grant is no longer available.");
    default:
      throw new Error(response.status === 401 || response.status === 403
        ? "Your current session or role does not authorize this request."
        : "The company update service could not complete this request.");
  }
}

export function PersonalHubSpotCompanyWork({ path, scope, grantId, companyId, portalId }: {
  path: string;
  scope: string;
  grantId: string;
  companyId: string;
  portalId: string;
}) {
  const [workId, setWorkId] = useState("");
  const [description, setDescription] = useState("");
  const [plan, setPlan] = useState<WorkPlan | null>(null);
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ error?: boolean; text: string } | null>(null);
  const inFlight = useRef(false);
  const twinHref = plan ? twinHomeHref({ grantId, workId: plan.work.id, planId: plan.planId }) : null;

  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || !workId.trim() || !description.trim()) return;
    inFlight.current = true;
    setBusy(true);
    setFeedback(null);
    setPlan(null);
    try {
      const input = { workId: workId.trim(), description: description.trim() };
      const result = await request<Partial<WorkPlan> & { state?: string; companyId?: string }>(`${path}/prepare`, scope, input);
      if (
        result?.state !== "approval_required" || result.companyId !== companyId ||
        result.work?.id !== input.workId || typeof result.work.title !== "string" ||
        result.description !== input.description || typeof result.planId !== "string" ||
        !/^xpl_[\w-]{1,150}$/.test(result.planId) ||
        typeof result.decisionId !== "string" || !result.decisionId || result.decisionId.length > 160
      ) {
        throw new Error("The returned plan could not be matched to this company and Work.");
      }
      setPlan({
        work: result.work,
        description: result.description,
        planId: result.planId,
        decisionId: result.decisionId,
      });
      setReview(true);
    } catch (error) {
      setFeedback({ error: true, text: error instanceof Error ? error.message : "The plan could not be prepared." });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  async function approve() {
    if (!plan || !review || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setFeedback(null);
    setReview(false);
    try {
      const result = await request<{ planId?: string; complete?: boolean; state?: string }>(`${path}/approve`, scope, {
        workId: plan.work.id, planId: plan.planId, decisionId: plan.decisionId,
      });
      setFeedback(result?.planId === plan.planId && result.complete === true && result.state === "reconciled"
        ? { text: "Provider readback matched the approved update. Open Twin to inspect the stored receipt and continuity." }
        : { error: true, text: "The update has no confirmed outcome yet. Check the stored state in Twin before preparing another update." });
    } catch (error) {
      setFeedback({
        error: true,
        text: `${error instanceof Error ? error.message : "The approval outcome is unavailable."} Check the stored state in Twin before preparing another update.`,
      });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <details className={`mt-3 ${consoleRecordClass}`}>
      <summary className={`cursor-pointer ${consoleRecordTitleClass}`}>Prepare a governed description update</summary>
      <div className="mt-3 space-y-3">
        {!review && !plan ? (
          <form onSubmit={(event) => void prepare(event)} className="grid max-w-xl gap-3">
            <label className="grid gap-1 text-sm leading-6">
              Active Work ID you own in this workspace
              <ConsoleInput
                required maxLength={240} value={workId} onChange={(event) => setWorkId(event.target.value)}
                disabled={busy} className="mt-0"
              />
            </label>
            <label className="grid gap-1 text-sm leading-6">
              Proposed company description
              <ConsoleTextarea
                required maxLength={2000} rows={3} value={description} onChange={(event) => setDescription(event.target.value)}
                disabled={busy} className="mt-0"
              />
            </label>
            <Button type="submit" className="w-fit" disabled={busy || !workId.trim() || !description.trim()}>
              {busy ? "Preparing…" : "Prepare update"}
            </Button>
          </form>
        ) : null}

        {review && plan ? (
          <div className="space-y-3">
            <Banner variant="warning" title="Review the exact provider update">
              Approval requests a write to company {companyId} in HubSpot account {portalId}. Govern checks your current approval permission.
            </Banner>
            <p className="break-words text-sm leading-6">Work {plan.work.title} ({plan.work.id})</p>
            <p className="break-words font-mono text-sm leading-6 text-muted-foreground">{plan.planId}</p>
            <p className="whitespace-pre-wrap break-words rounded-md border border-border bg-muted p-3 text-sm leading-6">{plan.description}</p>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void approve()} disabled={busy}>Approve and run update</Button>
              <Button variant="outline" onClick={() => { setReview(false); setPlan(null); }} disabled={busy}>Back to draft</Button>
            </div>
          </div>
        ) : null}

        {plan && busy ? <p role="status" className="text-sm leading-6">Checking approval, execution, and readback…</p> : null}
        {feedback ? <p role={feedback.error ? "alert" : "status"} className="text-sm leading-6">{feedback.text}</p> : null}
        {twinHref ? <Button asChild variant="link" className="h-auto px-0"><Link href={twinHref} prefetch={false}>Open Twin in the Workbench</Link></Button> : null}
      </div>
    </details>
  );
}
