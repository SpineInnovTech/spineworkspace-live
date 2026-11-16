"use client";
import { useEffect, useRef, useState } from "react";
import {
  ApiKeyIssueSchema,
  ApiKeyIssueResultSchema,
  parseApiKeyInventory,
  sameApiKeyScope,
  type ApiKeyInventory,
  type ApiKeyScope,
  type ApiKeyPermission,
  type ApiKeyRecord,
} from "@spineworkspace/contracts";
import { Button, Panel } from "@spineworkspace/design-system/primitives";
import { ConsoleInput, consoleRecordClass, consoleRecordTitleClass } from "@/components/console/console-fields";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";

const base = "/api/v1/keys";
function decodeScope(scope: string): ApiKeyScope {
  const value: unknown = JSON.parse(decodeURIComponent(scope));
  if (
    !Array.isArray(value) ||
    value.length !== 3 ||
    !value.every((part) => typeof part === "string" && part)
  )
    throw new Error("scope_invalid");
  return { tenantId: value[0], workspaceId: value[1], principalId: value[2] };
}
async function api(
  scope: string,
  path = "",
  method = "GET",
  body?: unknown,
  signal?: AbortSignal
): Promise<unknown> {
  const bounded = new AbortController();
  const cancel = () => bounded.abort(signal?.reason);
  if (signal?.aborted) cancel();
  else signal?.addEventListener("abort", cancel, { once: true });
  const deadline = setTimeout(
    () => bounded.abort(new Error("Key status timed out. Refresh to verify the retained records.")),
    20_000
  );
  try {
    const response = await fetch(`${base}${path}`, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: { [BOARD_SCOPE_HEADER]: scope, "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: bounded.signal,
    });
    if (!response.ok)
      throw new Error(
        response.status === 403
          ? "Only a current organization owner or administrator can manage keys."
          : response.status === 409
            ? "The workspace or key changed. Refresh before continuing."
            : "Key status could not be verified. Refresh to check retained records before issuing another key."
      );
    const value: unknown = await response.json();
    if (
      !value ||
      typeof value !== "object" ||
      !("scope" in value) ||
      value.scope !== scope ||
      !("data" in value)
    )
      throw new Error("The response belongs to a different session. Refresh to continue.");
    return value.data;
  } finally {
    clearTimeout(deadline);
    signal?.removeEventListener("abort", cancel);
  }
}
async function read(scope: string, path = "", signal?: AbortSignal) {
  const data = parseApiKeyInventory(
    await api(scope, path, "GET", undefined, signal),
    decodeScope(scope)
  );
  if (!data) throw new Error("Key readback was not valid. Refresh to retry.");
  return data;
}
const time = (value: string | null) => (value ? new Date(value).toLocaleString() : "Never");
function KeysSession({ scope }: { scope: string }) {
  const [data, setData] = useState<ApiKeyInventory | null>(null),
    [error, setError] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState<string | null>(null);
  const [name, setName] = useState(""),
    [days, setDays] = useState(7),
    [permissions, setPermissions] = useState<ApiKeyPermission[]>(["workspace:read"]),
    [secret, setSecret] = useState<string | null>(null),
    [revoke, setRevoke] = useState<ApiKeyRecord | null>(null);
  const requestKey = useRef<string | null>(null),
    uncertainRevoke = useRef<ApiKeyRecord | null>(null),
    pending = useRef<AbortController | null>(null),
    mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    const controller = new AbortController();
    pending.current = controller;
    read(scope, "", controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setData(value);
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted)
          setError(err instanceof Error ? err.message : "Keys unavailable");
      })
      .finally(() => {
        if (pending.current === controller) pending.current = null;
      });
    const hide = () => {
      if (document.visibilityState !== "visible") setSecret(null);
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      mounted.current = false;
      pending.current?.abort();
      document.removeEventListener("visibilitychange", hide);
    };
  }, [scope]);
  async function refresh() {
    if (pending.current || busy) return;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setRevoke(null);
    setSecret(null);
    setData(null);
    try {
      setError(null);
      setNotice(null);
      const target = uncertainRevoke.current;
      const detail = target ? await read(scope, `/${target.id}`, controller.signal) : null;
      const current = detail?.records[0];
      if (
        target &&
        (!current ||
          detail?.records.length !== 1 ||
          current.id !== target.id ||
          current.audit.issued !== target.audit.issued)
      )
        throw new Error("The key could not be independently identified. Refresh to retry.");
      const inventory = await read(scope, "", controller.signal);
      if (controller.signal.aborted || !mounted.current) return;
      if (target && current?.status === "revoked" && current.audit.revoked) {
        const retained = inventory.records.find((record) => record.id === target.id);
        if (
          !retained ||
          retained.status !== "revoked" ||
          retained.audit.revoked !== current.audit.revoked
        )
          throw new Error("Revocation is unconfirmed. Refresh to check the retained key.");
        setNotice("Revocation independently verified. This key can no longer read the platform.");
      }
      uncertainRevoke.current = null;
      setData(inventory);
    } catch (err) {
      if (!controller.signal.aborted && mounted.current) {
        setData(null);
        setError(err instanceof Error ? err.message : "Keys unavailable");
      }
    } finally {
      if (pending.current === controller) pending.current = null;
      if (mounted.current) setBusy(false);
    }
  }
  async function issue() {
    if (pending.current || busy) return;
    const parsed = ApiKeyIssueSchema.safeParse({
      name,
      permissions,
      expiresInDays: days,
      requestKey: requestKey.current ?? crypto.randomUUID(),
    });
    if (!parsed.success) {
      setError(
        "Enter a name, choose at least one read permission, and set an expiry from 1 to 90 days."
      );
      return;
    }
    requestKey.current = parsed.data.requestKey;
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError(null);
    setSecret(null);
    setNotice(null);
    try {
      const result = ApiKeyIssueResultSchema.safeParse(
        await api(scope, "", "POST", parsed.data, controller.signal)
      );
      if (
        !result.success ||
        !sameApiKeyScope(result.data.scope, decodeScope(scope)) ||
        result.data.replayed === Boolean(result.data.secret)
      )
        throw new Error("The issuance response could not be verified.");
      const verified = await read(scope, `/${result.data.record.id}`, controller.signal),
        record = verified.records[0];
      if (
        !record ||
        verified.records.length !== 1 ||
        record.id !== result.data.record.id ||
        record.audit.issued !== result.data.record.audit.issued ||
        !record.effective
      )
        throw new Error(
          "The issued key was not confirmed by independent readback. Refresh and revoke it before trying again."
        );
      const inventory = await read(scope, "", controller.signal);
      const retained = inventory.records.find((entry) => entry.id === record.id);
      if (
        !retained ||
        !retained.effective ||
        retained.revision !== record.revision ||
        retained.audit.issued !== record.audit.issued
      )
        throw new Error(
          "The issued key inventory could not be verified. Refresh to check the retained key."
        );
      if (controller.signal.aborted || !mounted.current) return;
      setData(inventory);
      setSecret(result.data.secret);
      requestKey.current = null;
      setName("");
      setNotice(
        result.data.secret
          ? "Key issued and independently verified. Save it now; it cannot be shown again."
          : "This request already created a key. Its secret cannot be recovered. Revoke that key and issue a new one if you did not save it."
      );
    } catch (err) {
      if (!controller.signal.aborted && mounted.current) {
        setData(null);
        setRevoke(null);
        setError(
          err instanceof Error ? err.message : "Issuance is unconfirmed. Refresh before retrying."
        );
      }
    } finally {
      if (pending.current === controller) pending.current = null;
      if (mounted.current) setBusy(false);
    }
  }
  async function confirmRevoke() {
    if (!revoke || pending.current || busy) return;
    const target = revoke,
      controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError(null);
    setSecret(null);
    setNotice(null);
    try {
      const latest = await read(scope, `/${target.id}`, controller.signal);
      const current = latest.records[0];
      if (
        !current ||
        latest.records.length !== 1 ||
        current.id !== target.id ||
        current.audit.issued !== target.audit.issued
      )
        throw new Error("The key could not be independently identified. Refresh to retry.");
      if (current.status !== "revoked" && current.revision !== target.revision)
        throw new Error("The key changed. Refresh and review it again.");
      if (current.status !== "revoked") {
        await api(
          scope,
          `/${target.id}`,
          "DELETE",
          { requestKey: crypto.randomUUID(), expectedRevision: target.revision },
          controller.signal
        );
      }
      const verified = await read(scope, `/${target.id}`, controller.signal);
      if (
        verified.records.length !== 1 ||
        verified.records[0]?.id !== target.id ||
        verified.records[0].audit.issued !== target.audit.issued ||
        verified.records[0]?.status !== "revoked" ||
        !verified.records[0].audit.revoked
      )
        throw new Error("Revocation is unconfirmed. Refresh to check the retained key.");
      const inventory = await read(scope, "", controller.signal);
      const retained = inventory.records.find((record) => record.id === target.id);
      if (
        !retained ||
        retained.status !== "revoked" ||
        retained.audit.revoked !== verified.records[0].audit.revoked
      )
        throw new Error("Revocation is unconfirmed. Refresh to check the retained key.");
      if (controller.signal.aborted || !mounted.current) return;
      setData(inventory);
      setRevoke(null);
      uncertainRevoke.current = null;
      setNotice("Revocation independently verified. This key can no longer read the platform.");
    } catch (err) {
      if (!controller.signal.aborted && mounted.current) {
        uncertainRevoke.current = target;
        setData(null);
        setRevoke(null);
        setError(err instanceof Error ? err.message : "Revocation unconfirmed.");
      }
    } finally {
      if (pending.current === controller) pending.current = null;
      if (mounted.current) setBusy(false);
    }
  }
  return (
    <div className="space-y-4">
      <Panel
        title="Workspace API keys"
        description="Server-to-server access to this workspace’s details and activation status. Keys do not sign in users or authorize business actions."
      >
        <p className="text-sm leading-6 text-muted-foreground">
          An organization owner or administrator can issue a key for up to 90 days. Access also
          requires the issuer’s current membership and original role. Store keys only on your
          server; never in frontend code.
        </p>
        {error && (
          <p role="alert" className="mt-3 text-sm leading-6 text-destructive">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-3 text-sm leading-6">
            {notice}
          </p>
        )}
        <div className="mt-4">
          <Button variant="secondary" onClick={() => void refresh()} disabled={busy}>
            Refresh key status
          </Button>
        </div>
        {!data && !error && <p className="mt-3 text-sm leading-6">Loading verified keys…</p>}
        {data && (
          <>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Read from Tenants · {time(data.observedAt)}
            </p>
            {data.truncated && <p role="status" className="text-sm leading-6 text-muted-foreground">Showing the latest 100 keys.</p>}
            <form
              className={`mt-4 grid gap-3 ${consoleRecordClass}`}
              onSubmit={(event) => {
                event.preventDefault();
                void issue();
              }}
            >
              <label className="text-sm leading-6">
                Key name
                <ConsoleInput
                  value={name}
                  maxLength={80}
                  disabled={busy}
                  onChange={(event) => {
                    setName(event.target.value);
                    requestKey.current = null;
                  }}
                />
              </label>
              <label className="text-sm leading-6">
                Expires in days
                <ConsoleInput
                  className="w-28"
                  type="number"
                  min={1}
                  max={90}
                  value={days}
                  disabled={busy}
                  onChange={(event) => {
                    setDays(Number(event.target.value));
                    requestKey.current = null;
                  }}
                />
              </label>
              <fieldset disabled={busy}>
                <legend className={consoleRecordTitleClass}>Read permissions</legend>
                {(["workspace:read", "activation:read"] as const).map((permission) => (
                  <label key={permission} className="mt-2 flex items-center gap-2 text-sm leading-6">
                    <input
                      type="checkbox"
                      checked={permissions.includes(permission)}
                      onChange={(event) => {
                        setPermissions(
                          event.target.checked
                            ? [...permissions, permission]
                            : permissions.filter((value) => value !== permission)
                        );
                        requestKey.current = null;
                      }}
                    />
                    {permission === "workspace:read"
                      ? "Workspace details"
                      : "Activation version and status"}
                  </label>
                ))}
              </fieldset>
              <Button type="submit" disabled={busy}>
                {busy ? "Verifying…" : "Issue API key"}
              </Button>
            </form>
            {secret && (
              <section
                aria-label="New API key"
                className="mt-4 rounded-lg border border-primary bg-card p-4 text-card-foreground shadow-sm"
              >
                <p className={consoleRecordTitleClass}>Shown once</p>
                <code className="mt-2 block break-all select-all font-mono text-sm leading-6">{secret}</code>
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={() =>
                      void navigator.clipboard
                        .writeText(secret)
                        .then(() => setNotice("Key copied. Store it securely on your server."))
                        .catch(() =>
                          setError("Copy was unavailable. Select and copy the key manually.")
                        )
                    }
                  >
                    Copy key
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSecret(null);
                      setNotice("The key is hidden. It cannot be shown again.");
                    }}
                  >
                    I saved the key
                  </Button>
                </div>
              </section>
            )}
            {data.records.length === 0 ? (
              <p className="mt-4 text-sm leading-6">No API keys have been issued for this workspace.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border rounded-lg border border-border bg-card">
                {data.records.map((record) => (
                  <li key={record.id} className="space-y-2 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className={consoleRecordTitleClass}>{record.name}</h3>
                      <span className="text-sm leading-6">{record.status.replaceAll("_", " ")}</span>
                    </div>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {record.prefix}… · {record.permissions.join(", ")}
                    </p>
                    <p className="text-sm leading-6 text-muted-foreground">
                      Expires {time(record.expiresAt)} · Last used {time(record.lastUsedAt)}
                    </p>
                    {!record.revokedAt && (
                      <Button variant="secondary" disabled={busy} onClick={() => setRevoke(record)}>
                        Revoke {record.name}
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {revoke && (
              <section aria-label="Review key revocation" className="mt-4 rounded-lg border border-border bg-card p-4 shadow-sm">
                <p>Revoke “{revoke.name}”? Applications using this key will lose access.</p>
                <div className="mt-3 flex gap-2">
                  <Button disabled={busy} onClick={() => void confirmRevoke()}>
                    Confirm revocation
                  </Button>
                  <Button variant="secondary" disabled={busy} onClick={() => setRevoke(null)}>
                    Cancel
                  </Button>
                </div>
              </section>
            )}
          </>
        )}
      </Panel>
      <Panel title="Use from your server">
        <p className="text-sm leading-6">
          Send the key in the Authorization bearer header, your organization in x-tenant-id, and
          this workspace in x-expected-workspace-id. Use GET /api/v1/key-access/workspace or GET
          /api/v1/key-access/activation for the permission you selected. Browser sign-in and
          governed actions continue to use their existing session and approval flows.
        </p>
      </Panel>
    </div>
  );
}
export function ApiKeysPanel() {
  const scope = useBoardScope();
  return scope ? (
    <KeysSession key={scope} scope={scope} />
  ) : (
    <p>Choose a verified workspace to manage API keys.</p>
  );
}
