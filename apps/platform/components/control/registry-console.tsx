"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Banner,
  Button,
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
  Panel,
  StatusPill,
} from "@spineworkspace/design-system/primitives";
import {
  parseRegistryConsole,
  parseRegistryReviewRead,
  registryDigest,
  type RegistryConsoleEvidence,
  type RegistryEntry,
  type RegistryReviewCommand,
  type RegistryScope,
} from "@spineworkspace/contracts";
import { useBoardScope } from "@/lib/board-scope-context";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { ConsoleSelect, ConsoleTextarea } from "@/components/console/console-fields";

class ReadError extends Error {
  constructor(readonly status: number) {
    super("Registry evidence unavailable");
  }
}
function identity(scope: string): RegistryScope {
  const tuple: unknown = JSON.parse(decodeURIComponent(scope));
  if (!Array.isArray(tuple) || tuple.length !== 3 || tuple.some((v) => typeof v !== "string"))
    throw new ReadError(409);
  return { tenantId: tuple[0], workspaceId: tuple[1], principalId: tuple[2] };
}
async function read(scope: string, path = "") {
  const response = await fetch(`/api/v1/control-registries${path}`, {
    headers: { [BOARD_SCOPE_HEADER]: scope },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new ReadError(response.status);
  const body: unknown = await response.json();
  if (
    !body ||
    typeof body !== "object" ||
    !("scope" in body) ||
    body.scope !== scope ||
    !("data" in body)
  )
    throw new ReadError(503);
  return body.data;
}
function Records({
  title,
  rows,
  description,
}: {
  title: string;
  rows: RegistryEntry[];
  description: string;
}) {
  return (
    <Panel title={title} description={description}>
      <p className="mb-2 text-sm leading-6 text-muted-foreground">
        {rows.length} records reported by this owner
      </p>
      {rows.length === 0 ? (
        <p>No records reported in this scope.</p>
      ) : (
        <CoreTable>
          <CoreTableHeader>
            <CoreTableRow>
              {["Identity", "Kind / version", "Owner state", "References"].map((v) => (
                <CoreTableHead scope="col" key={v}>
                  {v}
                </CoreTableHead>
              ))}
            </CoreTableRow>
          </CoreTableHeader>
          <CoreTableBody>
            {rows.map((v) => (
              <CoreTableRow key={`${v.kind}:${v.id}`}>
                <CoreTableCell>{v.id}</CoreTableCell>
                <CoreTableCell>
                  {v.kind} · {v.version ?? "version not reported"}
                </CoreTableCell>
                <CoreTableCell>{v.state}</CoreTableCell>
                <CoreTableCell>
                  {[v.capabilityId, v.bindingId, v.transport].filter(Boolean).join(" · ") ||
                    "None reported"}
                </CoreTableCell>
              </CoreTableRow>
            ))}
          </CoreTableBody>
        </CoreTable>
      )}
    </Panel>
  );
}
function RegistrySession({ scope }: { scope: string }) {
  const [data, setData] = useState<RegistryConsoleEvidence | null>(null),
    [error, setError] = useState<number | null>(null),
    [loading, setLoading] = useState(true);
  const [review, setReview] = useState(false),
    [reason, setReason] = useState(""),
    [verdict, setVerdict] = useState<RegistryReviewCommand["verdict"]>("reviewed"),
    [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<RegistryReviewCommand | null>(null),
    [message, setMessage] = useState<string | null>(null),
    [confirmed, setConfirmed] = useState(false);
  const epoch = useRef(0),
    locked = useRef(false);
  const refresh = useCallback(async () => {
    const generation = ++epoch.current;
    setLoading(true);
    setError(null);
    setReview(false);
    setMessage(null);
    setConfirmed(false);
    try {
      const value = parseRegistryConsole(await read(scope), identity(scope));
      if (!value || (await registryDigest(value.snapshot)) !== value.snapshotHash)
        throw new ReadError(503);
      if (generation === epoch.current) setData(value);
    } catch (e) {
      if (generation === epoch.current) {
        setData(null);
        setError(e instanceof ReadError ? e.status : 503);
      }
    } finally {
      if (generation === epoch.current) setLoading(false);
    }
  }, [scope]);
  useEffect(() => {
    void refresh();
    return () => {
      epoch.current++;
    };
  }, [refresh]);
  async function submit(command: RegistryReviewCommand) {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setMessage(null);
    setConfirmed(false);
    setPending(command);
    try {
      let saved: unknown, expectedReviewId: string | undefined;
      try {
        saved = await read(scope, `/reviews/${command.requestKey}`);
      } catch (e) {
        if (!(e instanceof ReadError) || e.status !== 404) throw e;
      }
      if (!saved) {
        const response = await fetch("/api/v1/control-registries", {
          method: "POST",
          headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: scope },
          body: JSON.stringify(command),
          cache: "no-store",
          signal: AbortSignal.timeout(15_000),
        });
        if (!response.ok) throw new ReadError(response.status);
        const ack: unknown = await response.json();
        if (
          !ack ||
          typeof ack !== "object" ||
          !("scope" in ack) ||
          ack.scope !== scope ||
          !("accepted" in ack) ||
          ack.accepted !== true ||
          !("requestKey" in ack) ||
          ack.requestKey !== command.requestKey ||
          !("reviewId" in ack) ||
          typeof ack.reviewId !== "string" ||
          !/^pcr_[a-f0-9-]{36}$/.test(ack.reviewId)
        )
          throw new ReadError(503);
        expectedReviewId = ack.reviewId;
        saved = await read(scope, `/reviews/${command.requestKey}`);
      }
      const result = parseRegistryReviewRead(saved, identity(scope)),
        receipt = result?.records[0];
      if (
        !receipt ||
        result?.records.length !== 1 ||
        receipt.actorId !== identity(scope).principalId ||
        receipt.requestKey !== command.requestKey ||
        receipt.snapshotHash !== command.snapshotHash ||
        receipt.reason !== command.reason ||
        receipt.verdict !== command.verdict
      )
        throw new ReadError(503);
      if (expectedReviewId && receipt.id !== expectedReviewId) throw new ReadError(503);
      setError(null);
      setConfirmed(true);
      setMessage(
        `Review saved and independently confirmed: ${receipt.id}. This records an inspection; it does not activate or authorize execution.`
      );
      setReview(false);
      setPending(null);
      setData((value) =>
        value
          ? {
              ...value,
              reviews: [receipt, ...value.reviews.filter((v) => v.id !== receipt.id)].slice(0, 100),
            }
          : value
      );
    } catch (e) {
      setData(null);
      setReview(false);
      setError(e instanceof ReadError ? e.status : 503);
      if (e instanceof ReadError && e.status === 409) {
        setPending(null);
        setMessage(
          "The registry changed before this review could be saved. Refresh and review the current snapshot."
        );
        return;
      }
      setMessage(
        "Review unconfirmed. Retry confirmation using the same request; no success is inferred from an acknowledgement."
      );
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  const sections = data
    ? [
        {
          title: "Compiled declarations",
          rows: data.snapshot.compiled.definitions,
          description:
            "Configuration compiler output loaded by this Gateway. Git remains definition authority.",
        },
        {
          title: "Semantic capabilities",
          rows: data.snapshot.runtime.semantics,
          description: "Active definitions returned by Integration Management.",
        },
        {
          title: "Tool metadata",
          rows: data.snapshot.runtime.tools,
          description: "Metadata enablement is separate from grants and governed execution.",
        },
        {
          title: "Enabled route metadata",
          rows: data.snapshot.runtime.routes,
          description:
            "Enabled routes returned for this workspace; disabled routes are not included by this owner contract.",
        },
        {
          title: "Workspace bindings",
          rows: data.snapshot.runtime.bindings,
          description:
            "Authorization lifecycle reported by the canonical connection binding owner.",
        },
        {
          title: "Host inventory",
          rows: data.snapshot.runtime.assets,
          description:
            "Discovered resources, including agents. Discovery does not grant execution; these are not fleet totals.",
        },
      ]
    : [];
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button onClick={() => void refresh()} disabled={loading || busy}>
          Refresh registries
        </Button>
        {data?.authority.role === "operator" ? (
          <Button
            disabled={loading || busy || !!pending}
            onClick={() => {
              setReview(true);
              setReason("");
              setMessage(null);
            }}
          >
            Review snapshot
          </Button>
        ) : null}
      </div>
      {loading ? <p role="status" className="text-sm leading-6 text-muted-foreground">Reading authoritative registries…</p> : null}
      {error ? (
        <Banner
          variant="warning"
          title={
            error === 403
              ? "Operator access denied"
              : error === 409
                ? "Registry snapshot changed"
                : "Registry evidence unavailable"
          }
        >
          Previous records are hidden. Refresh after access and owner availability are restored.
        </Banner>
      ) : null}
      {message ? (
        <Banner
          variant={confirmed ? "success" : "warning"}
          title={confirmed ? "Review confirmed" : "Review unconfirmed"}
        >
          {message}
        </Banner>
      ) : null}
      {pending ? (
        <Button disabled={busy} onClick={() => void submit(pending)}>
          Retry review confirmation
        </Button>
      ) : null}
      {review && data ? (
        <section
          role="dialog"
          aria-label="Review exact registry snapshot"
          className="space-y-3 rounded-lg border border-border bg-card p-4 shadow-sm"
        >
          <p>
            Review snapshot <span className="break-all font-mono">{data.snapshotHash}</span> from{" "}
            {data.observedAt}. This records your inspection only.
          </p>
          <label className="block text-sm leading-6">
            Assessment
            <ConsoleSelect
              aria-label="Assessment"
              value={verdict}
              onChange={(e) => setVerdict(e.target.value as RegistryReviewCommand["verdict"])}
            >
              <option value="reviewed">Reviewed</option>
              <option value="needs_attention">Needs attention</option>
            </ConsoleSelect>
          </label>
          <label className="block text-sm leading-6">
            Review note
            <ConsoleTextarea
              aria-label="Review note"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={1000}
            />
          </label>
          <Button
            disabled={busy || !reason.trim()}
            onClick={() =>
              void submit({
                requestKey: crypto.randomUUID(),
                snapshotHash: data.snapshotHash,
                verdict,
                reason: reason.trim(),
              })
            }
          >
            Confirm inspection review
          </Button>
          <Button disabled={busy} onClick={() => setReview(false)}>
            Cancel review
          </Button>
        </section>
      ) : null}
      {data ? (
        <>
          <Panel title="Authority and provenance">
            <p>
              Workspace {data.scope.workspaceId} · observed {data.observedAt}
            </p>
            <p>
              Compiler {data.snapshot.compiled.compilerVersion} ·{" "}
              {data.snapshot.compiled.environment} · {data.snapshot.compiled.authority} authority
            </p>
            <p className="break-all font-mono text-sm leading-6">
              Effective configuration: {data.snapshot.compiled.effectiveConfigSha}
            </p>
            <p className="break-all font-mono text-sm leading-6">Snapshot: {data.snapshotHash}</p>
            <p className="my-2">
              Definitions remain versioned in Git. Capability metadata remains in Integration
              Management. Review receipts are immutable records owned by Tenants operator audit.
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
              <Button asChild variant="link" className="h-auto px-0">
                <a
                  href="https://github.com/SpineInnovTech/spineworkspace-live/tree/main/config"
                  target="_blank"
                  rel="noreferrer"
                >
                  Review definition sources
                </a>
              </Button>
              <Button asChild variant="link" className="h-auto px-0">
                <a
                  href="https://github.com/SpineInnovTech/spineworkspace-live/blob/main/docs/canon/REPO-LAYOUT-CONFIG-MAP.md"
                  target="_blank"
                  rel="noreferrer"
                >
                  Registry ownership map
                </a>
              </Button>
              <Button asChild variant="link" className="h-auto px-0">
                <Link href="/capabilities">Inspect capability eligibility</Link>
              </Button>
              <Button asChild variant="link" className="h-auto px-0">
                <Link href="/integrate/hosts">Inspect host connections</Link>
              </Button>
            </div>
          </Panel>
          <Panel
            title="Reference consistency"
            description="Checks cover only the reported declarations, semantic references and workspace bindings. They do not prove provider health, policy approval or executable MCP adapters."
          >
            {data.snapshot.checks.map((c, i) => (
              <p key={`${c.code}:${c.target}:${i}`} className="my-2">
                <StatusPill tone={c.result === "consistent" ? "success" : "warning"}>
                  {c.result}
                </StatusPill>{" "}
                {c.target} — {c.message}
              </p>
            ))}
          </Panel>
          {sections.map((v) => (
            <Records key={v.title} {...v} />
          ))}
          <Panel title="Immutable inspection history">
            {data.truncated ? <p>Only the latest 100 reviews are shown.</p> : null}
            {data.reviews.length ? (
              data.reviews.map((v) => (
                <article key={v.id} className="border-b py-3 text-sm leading-6">
                  <p>
                    {v.verdict} · {v.actorId} · {v.createdAt}
                  </p>
                  <p>{v.reason}</p>
                  <p className="break-all font-mono text-sm leading-6">{v.snapshotHash}</p>
                </article>
              ))
            ) : (
              <p>No inspection reviews recorded in this workspace.</p>
            )}
          </Panel>
        </>
      ) : null}
    </div>
  );
}
export function RegistryConsole() {
  const scope = useBoardScope();
  return scope ? (
    <RegistrySession key={scope} scope={scope} />
  ) : (
    <Banner variant="warning" title="Workspace unavailable">
      A verified operator workspace is required.
    </Banner>
  );
}
