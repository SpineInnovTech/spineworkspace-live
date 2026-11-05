"use client";

import { useCallback, useRef, useState } from "react";
import { Loader2, Send, Square } from "lucide-react";

import {
  newIdempotencyKey,
  submitIntent,
  type TwinClientOptions,
} from "@/lib/twin/surface-client";
import type { TwinStreamEvent } from "@/lib/twin/surface-contract";

type Turn =
  | { id: string; role: "user"; text: string }
  | {
      id: string;
      role: "twin";
      text: string;
      status: "streaming" | "complete" | "failed" | "interrupted";
      note?: string;
      workId?: string;
    };

interface IntentComposerProps {
  workId: string | null;
  entityRef?: string;
  client?: TwinClientOptions;
  disabledReason?: string;
  onWorkTouched?: (workId: string) => void;
}

export function IntentComposer({
  workId,
  entityRef,
  client,
  disabledReason,
  onWorkTouched,
}: IntentComposerProps) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  // One key per logical submission so a retried POST cannot create duplicate Work.
  const keyRef = useRef<string | null>(null);

  const send = useCallback(async () => {
    const message = draft.trim();
    if (!message || busy || disabledReason) return;

    const turnId = crypto.randomUUID();
    const controller = new AbortController();
    abortRef.current = controller;
    keyRef.current = keyRef.current ?? newIdempotencyKey();
    const idempotencyKey = keyRef.current;

    setDraft("");
    setBusy(true);
    setTurns((t) => [
      ...t,
      { id: `${turnId}-u`, role: "user", text: message },
      { id: `${turnId}-t`, role: "twin", text: "", status: "streaming", note: "Connecting to Twin" },
    ]);

    const patch = (update: (turn: Extract<Turn, { role: "twin" }>) => Extract<Turn, { role: "twin" }>) =>
      setTurns((all) =>
        all.map((t) => (t.id === `${turnId}-t` && t.role === "twin" ? update(t) : t))
      );

    const handle = (event: TwinStreamEvent) => {
      if (event.type === "status") patch((t) => ({ ...t, note: event.message }));
      if (event.type === "twin_chunk") patch((t) => ({ ...t, text: t.text + event.text }));
      if (event.type === "twin_complete") {
        patch((t) => ({
          ...t,
          text: event.reply || t.text,
          status: "complete",
          note: event.contextHits === undefined ? undefined : `${event.contextHits} context hits`,
          workId: event.workId,
        }));
        if (event.workId) onWorkTouched?.(event.workId);
      }
      if (event.type === "error") {
        patch((t) => ({ ...t, status: "failed", note: event.message }));
      }
    };

    const { completed } = await submitIntent(
      { message, workId: workId ?? undefined, entityRef, idempotencyKey },
      handle,
      { ...client, signal: controller.signal }
    );

    if (completed) keyRef.current = null;
    patch((t) =>
      t.status === "streaming"
        ? {
            ...t,
            status: "interrupted",
            note: "Stopped before the Twin finished. Nothing is confirmed.",
          }
        : t
    );
    setBusy(false);
    abortRef.current = null;
  }, [busy, client, disabledReason, draft, entityRef, onWorkTouched, workId]);

  return (
    <section aria-label="Ask or assign your Twin" className="flex min-h-0 flex-1 flex-col">
      <ol className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite">
        {turns.length === 0 ? (
          <li className="text-sm text-muted-foreground">
            State what you want done. The Twin will gather context, plan, and ask before acting.
          </li>
        ) : null}
        {turns.map((turn) =>
          turn.role === "user" ? (
            <li key={turn.id} className="ml-auto max-w-[85%] rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">
              {turn.text}
            </li>
          ) : (
            <li key={turn.id} className="max-w-[90%] rounded-lg border border-border bg-card px-3 py-2 text-sm">
              {turn.status === "streaming" && !turn.text ? (
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin" aria-hidden />
                  {turn.note}
                </span>
              ) : (
                <p className="whitespace-pre-wrap text-pretty">{turn.text}</p>
              )}
              {turn.status !== "streaming" && turn.note ? (
                <p
                  className={
                    turn.status === "complete"
                      ? "mt-1 text-xs text-muted-foreground"
                      : "mt-1 text-xs text-destructive"
                  }
                >
                  {turn.note}
                </p>
              ) : null}
            </li>
          )
        )}
      </ol>

      <form
        className="flex flex-col gap-2 border-t border-border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <label htmlFor="twin-intent" className="sr-only">
          Intent for your Twin
        </label>
        <textarea
          id="twin-intent"
          value={draft}
          rows={3}
          maxLength={4000}
          disabled={Boolean(disabledReason)}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              e.preventDefault();
              void send();
            }
          }}
          placeholder={disabledReason ?? "Ask or assign. Shift+Enter for a new line."}
          className="w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
        />
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            {workId ? "Continuing selected Work" : "Creates new Work if the Twin plans action"}
          </p>
          {busy ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
            >
              <Square className="size-3" aria-hidden /> Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!draft.trim() || Boolean(disabledReason)}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="size-3" aria-hidden /> Send
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
