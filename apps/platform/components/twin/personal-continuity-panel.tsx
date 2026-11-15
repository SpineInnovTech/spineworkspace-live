"use client";
import { useEffect, useRef, useState } from "react";
import { Banner, Button, Input, Panel, Textarea } from "@spineworkspace/design-system/primitives";
import {
  PersonalContextEvidenceSchema,
  PersonalContinuityAckSchema,
  personalMemoryRecordId,
  parsePersonalContinuity,
  samePersonalScope,
  type PersonalContinuityEvidence,
  type PersonalMemoryRecord,
} from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { parseTwinOutput, type TwinScope } from "@/lib/workspace-twin";
type Command = {
  method: "POST" | "DELETE";
  id?: string;
  body: Record<string, string>;
};
function ownerScope(scope: string): TwinScope {
  const parts: unknown = JSON.parse(decodeURIComponent(scope));
  if (
    !Array.isArray(parts) ||
    parts.length !== 3 ||
    !parts.every((v) => typeof v === "string" && v)
  )
    throw new Error("scope_invalid");
  return { tenantId: parts[0], workspaceId: parts[1], principalId: parts[2] };
}
class PersonalError extends Error {
  constructor(readonly status: number) {
    super("Personal context unavailable");
  }
}
export function PersonalContinuityPanel({ scope }: { scope: string }) {
  const [evidence, setEvidence] = useState<PersonalContinuityEvidence | null>(null),
    [selected, setSelected] = useState<PersonalMemoryRecord | null>(null),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [review, setReview] = useState(false),
    [pending, setPending] = useState<Command | null>(null),
    [title, setTitle] = useState(""),
    [content, setContent] = useState(""),
    [question, setQuestion] = useState(""),
    [answer, setAnswer] = useState("");
  const active = useRef<AbortController | null>(null),
    mounted = useRef(false),
    thread = useRef<string | null>(null);
  const alive = (c: AbortController) =>
    mounted.current && active.current === c && !c.signal.aborted;
  const hide = () => {
    setEvidence(null);
    setSelected(null);
    setAnswer("");
    setReview(false);
  };
  async function request(
    path: string,
    controller: AbortController,
    method = "GET",
    body?: unknown
  ) {
    const response = await fetch(path, {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
      cache: "no-store",
      signal: AbortSignal.any([
        controller.signal,
        AbortSignal.timeout(path.includes("workspace-twin") ? 95_000 : 20_000),
      ]),
      headers: {
        [BOARD_SCOPE_HEADER]: scope,
        ...(body === undefined ? {} : { "content-type": "application/json" }),
      },
    });
    if (!response.ok) throw new PersonalError(response.status);
    const envelope: unknown = await response.json();
    if (
      !envelope ||
      typeof envelope !== "object" ||
      !("scope" in envelope) ||
      envelope.scope !== scope ||
      !("data" in envelope)
    )
      throw new PersonalError(503);
    return envelope.data;
  }
  async function read(controller: AbortController, id?: string) {
    const data = parsePersonalContinuity(
      await request(`/api/v1/personal-continuity${id ? `/${id}` : ""}`, controller),
      ownerScope(scope)
    );
    if (!data || (id && (data.records.length !== 1 || data.records[0].id !== id)))
      throw new PersonalError(503);
    return data;
  }
  async function run(task: (controller: AbortController) => Promise<void>) {
    if (active.current) return;
    const c = new AbortController();
    active.current = c;
    setBusy(true);
    setNotice("");
    try {
      await task(c);
    } catch (error) {
      if (alive(c)) {
        hide();
        setNotice(
          error instanceof PersonalError && [401, 403].includes(error.status)
            ? "Your current access cannot read Personal continuity. Sign in again before continuing."
            : error instanceof PersonalError && error.status === 409
              ? "Personal context changed. Select Personal again before continuing. You can retry an unconfirmed save without creating a second copy."
              : "Personal continuity is unconfirmed. Previous content is hidden. Refresh or retry confirmation to check the saved result."
        );
      }
    } finally {
      if (active.current === c) {
        active.current = null;
        if (mounted.current) setBusy(false);
      }
    }
  }
  useEffect(() => {
    mounted.current = true;
    thread.current = crypto.randomUUID();
    return () => {
      mounted.current = false;
      active.current?.abort();
      active.current = null;
    };
  }, []);
  async function selectPersonal() {
    await run(async (c) => {
      hide();
      const value = PersonalContextEvidenceSchema.safeParse(
        await request("/api/v1/personal-continuity/context", c, "POST", {
          requestKey: crypto.randomUUID(),
        })
      );
      if (!value.success || !samePersonalScope(value.data.scope, ownerScope(scope)))
        throw new PersonalError(503);
      const current = await read(c);
      if (current.contextKey !== value.data.contextKey) throw new PersonalError(409);
      if (alive(c)) {
        setEvidence(current);
        setNotice(
          "Personal selected and independently confirmed. Only your explicitly saved notes are available."
        );
      }
    });
  }
  async function refresh() {
    await run(async (c) => {
      hide();
      const data = await read(c);
      if (alive(c)) setEvidence(data);
    });
  }
  async function load(id: string) {
    await run(async (c) => {
      setSelected(null);
      setAnswer("");
      setReview(false);
      const data = await read(c, id),
        record = data.records[0];
      if (record.state !== "active") throw new PersonalError(404);
      if (alive(c)) {
        setSelected(record);
        setNotice(
          "Saved human note independently read. Its original thread reference is preserved."
        );
      }
    });
  }
  async function mutate(command: Command) {
    await run(async (c) => {
      setPending(command);
      setReview(false);
      setAnswer("");
      // A confirmation must still refer to an active owned note. Replay of an uncertain
      // delete deliberately skips this preflight and independently verifies its tombstone.
      if (command.method === "DELETE" && !pending) {
        const current = await read(c, command.id);
        if (current.records[0].state !== "active") throw new PersonalError(409);
      }
      hide();
      const ack = PersonalContinuityAckSchema.safeParse(
        await request(
          `/api/v1/personal-continuity${command.id ? `/${command.id}` : ""}`,
          c,
          command.method,
          command.body
        )
      );
      if (
        !ack.success ||
        !samePersonalScope(ack.data.scope, ownerScope(scope)) ||
        ack.data.operation !== (command.method === "POST" ? "save" : "delete") ||
        ack.data.recordId !==
          (command.id ?? (await personalMemoryRecordId(ownerScope(scope), command.body.requestKey)))
      )
        throw new PersonalError(503);
      const detail = await read(c, ack.data.recordId),
        record = detail.records[0],
        list = await read(c);
      if (
        detail.contextKey !== list.contextKey ||
        (command.method === "DELETE"
          ? record.state !== "deleted" || list.records.some((r) => r.id === record.id)
          : record.state !== "active" ||
            record.title !== command.body.title.trim() ||
            record.content !== command.body.content.trim() ||
            record.threadId !== command.body.threadId)
      )
        throw new PersonalError(503);
      if (alive(c)) {
        setEvidence(list);
        setPending(null);
        setSelected(command.method === "POST" ? record : null);
        setNotice(
          command.method === "POST"
            ? "Saved note independently confirmed. It can now be resumed in Twin."
            : "Deletion independently confirmed. Note text was erased; the command receipt remains."
        );
        if (command.method === "POST") {
          setTitle("");
          setContent("");
        }
      }
    });
  }
  async function resume() {
    const current = selected;
    if (!current) return;
    await run(async (c) => {
      setAnswer("");
      const original = await read(c, current.id);
      if (original.records[0].state !== "active") throw new PersonalError(409);
      const data = parseTwinOutput(
        "ask",
        await request("/api/v1/workspace-twin/ask", c, "POST", {
          query: question.trim(),
          personal_memory_id: current.id,
        }),
        ownerScope(scope)
      );
      if (!data || !data.citations.includes(`personal-continuity:${current.id}`))
        throw new PersonalError(503);
      const after = await read(c, current.id);
      if (JSON.stringify(after.records[0]) !== JSON.stringify(original.records[0]))
        throw new PersonalError(409);
      if (alive(c)) {
        setAnswer(data.response);
        setNotice(
          "Twin resumed from the independently read human note. This AI response is not saved or promoted to business memory."
        );
      }
    });
  }
  async function exportSelected() {
    const original = selected;
    if (!original) return;
    await run(async (controller) => {
      const current = await read(controller, original.id),
        record = current.records[0];
      if (record.state !== "active" || JSON.stringify(record) !== JSON.stringify(original))
        throw new PersonalError(409);
      if (!alive(controller)) return;
      const blob = new Blob([JSON.stringify({ scope: ownerScope(scope), record }, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob),
        anchor = document.createElement("a");
      try {
        anchor.href = url;
        anchor.download = `personal-${record.id}.json`;
        anchor.click();
      } finally {
        URL.revokeObjectURL(url);
      }
      setNotice(
        "Selected human note exported after checking current access. This is one note, not a full account export."
      );
    });
  }
  return (
    <Panel
      title="Personal continuity"
      description="Save notes for yourself and continue with Twin when you return."
    >
      <div className="space-y-5">
        <p className="text-sm leading-6 text-muted-foreground">
          Selecting Personal changes your active context across this organization’s surfaces. Your
          notes stay private to your account and workspace.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button disabled={busy} onClick={() => void selectPersonal()}>
            Select Personal
          </Button>
          <Button variant="outline" disabled={busy} onClick={() => void refresh()}>
            Refresh Personal notes
          </Button>
        </div>
        {notice && (
          <Banner title="Personal continuity status" variant="info">
            {notice}
          </Banner>
        )}
        {pending && (
          <Button disabled={busy} onClick={() => void mutate(pending)}>
            Retry confirmation
          </Button>
        )}
        {evidence && (
          <>
            <p className="text-sm text-muted-foreground">
              {evidence.records.length} saved notes shown
              {evidence.truncated ? "; more older notes exist" : ""}.
            </p>
            <ul className="flex flex-wrap gap-2" aria-label="Saved Personal notes">
              {evidence.records.map((record) => (
                <li key={record.id}>
                  <Button
                    variant={selected?.id === record.id ? "secondary" : "outline"}
                    disabled={busy || !!pending}
                    onClick={() => void load(record.id)}
                  >
                    {record.title}
                  </Button>
                </li>
              ))}
            </ul>
            <label className="grid gap-2 text-sm font-medium">
              Note title
              <Input
                aria-label="Note title"
                value={title}
                maxLength={200}
                disabled={busy || !!pending}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Your personal note
              <Textarea
                aria-label="Your personal note"
                value={content}
                maxLength={8000}
                rows={4}
                disabled={busy || !!pending}
                onChange={(e) => setContent(e.target.value)}
              />
            </label>
            <p className="text-xs leading-5 text-muted-foreground">
              Saving confirms this is a note you chose to retain. Twin responses are never captured
              automatically.
            </p>
            <Button
              disabled={busy || !!pending || !title.trim() || !content.trim()}
              onClick={() =>
                void mutate({
                  method: "POST",
                  body: {
                    requestKey: crypto.randomUUID(),
                    threadId: selected?.threadId ?? thread.current ?? crypto.randomUUID(),
                    title: title.trim(),
                    content: content.trim(),
                    ...(selected ? { parentRecordId: selected.id } : {}),
                  },
                })
              }
            >
              Save my note
            </Button>
          </>
        )}
        {selected && (
          <section
            aria-label="Selected Personal note"
            className="space-y-4 rounded-lg border bg-muted/30 p-4"
          >
            <h3 className="text-base font-semibold">{selected.title}</h3>
            <p className="whitespace-pre-wrap text-sm leading-6">{selected.content}</p>
            <p className="break-words text-xs leading-5 text-muted-foreground">
              Human note · saved{" "}
              <time dateTime={selected.createdAt}>
                {new Date(selected.createdAt).toLocaleString()}
              </time>{" "}
              · original thread {selected.threadId} (user-supplied reference)
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={busy} onClick={() => void exportSelected()}>
                Export selected note
              </Button>
              <Button
                variant="outline"
                disabled={busy || !!pending}
                onClick={() => setReview(true)}
              >
                Forget selected note
              </Button>
            </div>
            {review && (
              <div
                role="dialog"
                aria-label="Confirm Personal deletion"
                className="space-y-3 rounded-lg border border-destructive/40 bg-background p-4 text-sm"
              >
                <p>
                  Erase this note’s title and text from your Personal continuity. An audit receipt
                  and original reference remain. Existing exported files are unaffected.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => setReview(false)} disabled={busy}>
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={busy}
                    onClick={() =>
                      void mutate({
                        method: "DELETE",
                        id: selected.id,
                        body: { requestKey: crypto.randomUUID() },
                      })
                    }
                  >
                    Confirm forget
                  </Button>
                </div>
              </div>
            )}
            <label className="grid gap-2 text-sm font-medium">
              Continue with Twin
              <Textarea
                aria-label="Continue with Twin"
                value={question}
                maxLength={8000}
                rows={3}
                disabled={busy || !!pending}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </label>
            <Button disabled={busy || !!pending || !question.trim()} onClick={() => void resume()}>
              Resume in Twin
            </Button>
            {answer && (
              <section
                aria-label="Personal Twin response"
                className="space-y-2 rounded-lg border bg-background p-4"
              >
                <h4 className="text-sm font-semibold">AI response — not saved</h4>
                <p className="whitespace-pre-wrap text-sm leading-6">{answer}</p>
              </section>
            )}
          </section>
        )}
      </div>
    </Panel>
  );
}
