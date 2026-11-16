"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Banner, Button, Panel, PlatformBadge } from "@spineworkspace/design-system/primitives";
import type { RunResult } from "@spineworkspace/cloudflare-adapters";
import type { TwinContextRecordRef, TwinContextSummary } from "@/lib/twin/context-record";
import { TwinContextPicker } from "./twin-context-picker";

type ObjectiveResult = RunResult & { businessContext?: TwinContextSummary };

export function TwinObjective() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [evidence, setEvidence] = useState("");
  const [contextRecord, setContextRecord] = useState<TwinContextRecordRef | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ObjectiveResult | null>(null);
  const inFlight = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || question.trim().length < 3) return;
    inFlight.current = true;
    setPending(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/v1/twin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          question: question.trim(),
          ...(contextRecord ? { contextRecord } : {}),
          anchors: evidence.trim()
            ? [{ id: "user-context", label: "Your context", text: evidence.trim(), source: "user" }]
            : [],
        }),
      });
      const body = (await response.json().catch(() => null)) as (ObjectiveResult & { error?: string }) | null;
      if (!response.ok || !body?.record) {
        throw new Error(body?.error ?? "Twin could not run this objective.");
      }
      setResult(body);
      if (body.record.persistence === "durable") router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Twin could not run this objective.");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <Panel title="Explore an objective" description="Ask Twin to reason over an authorized business record, context you enter, or both.">
      <form onSubmit={submit} className="space-y-3">
        <label className="block space-y-1 text-sm font-medium">
          <span>Objective</span>
          <textarea required minLength={3} maxLength={2000} rows={2} value={question}
            onChange={(event) => setQuestion(event.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
        </label>
        <label className="block space-y-1 text-sm font-medium">
          <span>Supporting context <span className="font-normal text-muted-foreground">(optional)</span></span>
          <textarea maxLength={4000} rows={3} value={evidence} onChange={(event) => setEvidence(event.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
        </label>
        <TwinContextPicker value={contextRecord} onChange={setContextRecord} disabled={pending} />
        <Button type="submit" disabled={pending || question.trim().length < 3}>
          {pending ? "Running objective…" : "Run objective"}
        </Button>
        {pending ? <p role="status" className="text-xs text-muted-foreground">Waiting for Twin.</p> : null}
      </form>
      <div className="mt-3" aria-live="polite">
        {error ? <Banner variant="warning" title="Objective unavailable">{error}</Banner> : null}
        {result?.businessContext ? (
          <div className="mb-2 space-y-1 rounded-md border border-border p-3 text-xs">
            <p className="font-semibold">Authorized business context</p>
            <p>{result.businessContext.label}</p>
            <p className="text-muted-foreground">
              Source observed <time dateTime={result.businessContext.observedAt}>{result.businessContext.observedAt}</time>
              {" · "}{result.businessContext.freshness}
            </p>
            <p className="text-muted-foreground">
              Context assembled <time dateTime={result.businessContext.assembledAt}>{result.businessContext.assembledAt}</time>
            </p>
          </div>
        ) : null}
        {result?.blocked ? <Banner variant="info" title="Objective blocked">{result.blocked.message}</Banner> : null}
        {result?.record.result ? (
          <div className="space-y-2 rounded-md border border-border p-3 text-sm">
            <p className="whitespace-pre-wrap break-words">{result.record.result.answer}</p>
            {result.record.result.uncertainty ? (
              <p className="text-xs text-muted-foreground">{result.record.result.uncertainty}</p>
            ) : null}
            <ul className="space-y-1 text-xs text-muted-foreground">
              {result.record.result.claims.map((claim, index) => (
                <li key={index}>{claim.text} · Evidence {claim.evidenceIds.map((id) => id === "user-context" ? "your context" : id === "spine-context" ? "authorized business record" : id).join(", ")}</li>
              ))}
            </ul>
            {result.record.proposals.length ? (
              <p className="text-xs text-muted-foreground">Twin returned {result.record.proposals.length} proposal suggestions. Any external action needs its own approved plan.</p>
            ) : null}
          </div>
        ) : null}
        {result ? (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <PlatformBadge variant="neutral">{result.record.persistence === "durable" ? "Saved run" : "Temporary run"}</PlatformBadge>
            {result.record.route ? <span>{result.record.route.providerId} / {result.record.route.modelId}</span> : null}
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
