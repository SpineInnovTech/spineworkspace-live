"use client";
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
} from "@spineworkspace/design-system/primitives";
import { ConsoleSelect } from "@/components/console/console-fields";
import {
  parseDomainRoleAck,
  parseDomainRoles,
  type DomainRoleCommand,
  type DomainRolesEvidence,
  type DomainRoleScope,
} from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { useBoardScope } from "@/lib/board-scope-context";
const base = "/api/v1/domain-roles";
function scopeValue(scope: string): DomainRoleScope {
  const value: unknown = JSON.parse(decodeURIComponent(scope));
  if (
    !Array.isArray(value) ||
    value.length !== 3 ||
    !value.every((item) => typeof item === "string" && item.length)
  )
    throw new Error("scope_invalid");
  return { tenantId: value[0], workspaceId: value[1], principalId: value[2] };
}
const labels = { viewer: "Viewer", contributor: "Contributor", revoked: "No access" };
async function read(scope: string, member: string, signal: AbortSignal) {
  const response = await fetch(`${base}${member ? `/${encodeURIComponent(member)}` : ""}`, {
    headers: { [BOARD_SCOPE_HEADER]: scope },
    credentials: "same-origin",
    cache: "no-store",
    signal,
  });
  if (!response.ok) throw new Error("domain_roles_unavailable");
  const body: unknown = await response.json();
  if (
    !body ||
    typeof body !== "object" ||
    !("scope" in body) ||
    body.scope !== scope ||
    !("data" in body)
  )
    throw new Error("scope_changed");
  const data = parseDomainRoles(body.data, scopeValue(scope), member || undefined);
  if (!data) throw new Error("domain_roles_invalid");
  return data;
}
function DomainRolesSession({
  scope,
  member,
  selectMember,
  readOnly,
}: {
  scope: string;
  member: string;
  selectMember: (id: string) => void;
  readOnly: boolean;
}) {
  const [data, setData] = useState<DomainRolesEvidence | null>(null),
    [busy, setBusy] = useState(false),
    [unavailable, setUnavailable] = useState(false);
  const [review, setReview] = useState<{
    domainId: string;
    role: DomainRoleCommand["role"];
    revision: string;
  } | null>(null);
  const [pending, setPending] = useState<{ memberId: string; command: DomainRoleCommand } | null>(
    null
  );
  const [notice, setNotice] = useState<string | null>(null),
    [uncertain, setUncertain] = useState(false);
  const active = useRef<AbortController | null>(null);
  const refresh = useCallback(async () => {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setData(null);
    setReview(null);
    try {
      const fresh = await read(
        scope,
        member,
        AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)])
      );
      if (!controller.signal.aborted) {
        setData(fresh);
        setUnavailable(false);
      }
    } catch {
      if (!controller.signal.aborted) {
        setData(null);
        setUnavailable(true);
      }
    } finally {
      if (active.current === controller) active.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }, [scope, member]);
  useEffect(() => {
    void refresh();
    return () => {
      active.current?.abort();
      active.current = null;
    };
  }, [refresh]);
  async function save(next: { memberId: string; command: DomainRoleCommand }, initial: boolean) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(20_000)]);
    setBusy(true);
    setPending(next);
    setReview(null);
    setNotice(null);
    let submitted = false;
    try {
      if (initial) {
        const fresh = await read(scope, next.memberId, signal);
        if (!fresh.canManage || fresh.target.revision !== next.command.expectedRevision)
          throw new Error("review_changed");
      }
      submitted = true;
      const response = await fetch(`${base}/${encodeURIComponent(next.memberId)}`, {
        method: "PUT",
        headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: scope },
        credentials: "same-origin",
        cache: "no-store",
        signal,
        body: JSON.stringify(next.command),
      });
      if (!response.ok) throw new Error("save_unconfirmed");
      const body: unknown = await response.json();
      if (
        !body ||
        typeof body !== "object" ||
        !("scope" in body) ||
        body.scope !== scope ||
        !("acknowledgement" in body)
      )
        throw new Error("scope_changed");
      const ack = parseDomainRoleAck(
        body.acknowledgement,
        scopeValue(scope),
        next.memberId,
        next.command
      );
      if (!ack) throw new Error("ack_invalid");
      const fresh = await read(scope, next.memberId, signal),
        decision = fresh.domains.find((domain) => domain.id === next.command.domainId);
      if (
        !decision ||
        decision.decisionId !== ack.decisionId ||
        decision.role !== next.command.role
      )
        throw new Error("readback_changed");
      if (!controller.signal.aborted) {
        setData(fresh);
        setPending(null);
        setUncertain(false);
        setUnavailable(false);
        setNotice("Domain access updated. A separate read confirmed the recorded decision.");
      }
    } catch {
      if (!controller.signal.aborted) {
        setData(null);
        setUnavailable(true);
        setUncertain(submitted);
        if (!submitted) setPending(null);
        setNotice(
          submitted
            ? "The change could not be confirmed. It may have completed. Retry confirmation with the same request before making another change."
            : "Access changed or could not be checked. No update was sent. Refresh and review again."
        );
      }
    } finally {
      if (active.current === controller) active.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  const canManage = Boolean(data?.canManage && !readOnly);
  const reviewedDomain = data?.domains.find((domain) => domain.id === review?.domainId);
  return (
    <Panel title="Domain access">
      <div className="space-y-4">
        <p>
          {readOnly
            ? "Your current organization-wide domain access, read from your membership."
            : "Choose which business domains a member may open. These organization-wide decisions apply in every workspace."}{" "}
          Personal Work and organization administration are separate.
        </p>
        <p className="text-sm leading-6 text-muted-foreground">
          Viewers can read permitted domain context. Contributors can prepare domain Work; existing
          approvals, connector permissions, and execution checks still apply.
        </p>
        <Button onClick={() => void refresh()} disabled={busy}>
          Refresh domain access
        </Button>
        {busy && !data ? <p role="status" className="text-sm leading-6 text-muted-foreground">Checking current domain access…</p> : null}
        {notice ? <p role="status" className="text-sm leading-6">{notice}</p> : null}
        {uncertain && pending ? (
          <Button disabled={busy} onClick={() => void save(pending, false)}>
            Retry confirmation
          </Button>
        ) : null}
        {unavailable ? (
          <Banner variant="warning" title="Domain access unavailable">
            Current access could not be verified. Refresh before making a change.
          </Banner>
        ) : null}
        {data ? (
          <>
            {canManage ? (
              <label className="flex flex-col gap-2">
                Member
                <ConsoleSelect
                  aria-label="Member"
                  className="max-w-lg"
                  value={data.target.id}
                  disabled={busy || uncertain}
                  onChange={(event) => selectMember(event.target.value)}
                >
                  {!data.members.some((entry) => entry.id === data.target.id) ? (
                    <option value={data.target.id}>{data.target.name}</option>
                  ) : null}
                  {data.members.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name} · {entry.membershipRole}
                    </option>
                  ))}
                </ConsoleSelect>
              </label>
            ) : (
              <p>
                Your access: {data.target.name}. Ask an organization administrator to change it.
              </p>
            )}
            {data.truncated ? <p>Showing the first 100 active members.</p> : null}
            {review && reviewedDomain && data.target.revision === review.revision ? (
              <div
                role="dialog"
                aria-label="Confirm domain access change"
                className="space-y-3 rounded-md border border-border bg-muted p-4"
              >
                <p>
                  Change {data.target.name}’s access to {reviewedDomain.label} from{" "}
                  {labels[reviewedDomain.role]} to {labels[review.role]} across this organization?
                </p>
                <p>
                  This affects domain access in every workspace. It does not change the member’s
                  organization role or approve external actions.
                </p>
                <Button
                  disabled={busy}
                  onClick={() =>
                    void save(
                      {
                        memberId: data.target.id,
                        command: {
                          requestKey: crypto.randomUUID(),
                          expectedRevision: review.revision,
                          domainId: review.domainId,
                          role: review.role,
                        },
                      },
                      true
                    )
                  }
                >
                  Confirm domain change
                </Button>
                <Button disabled={busy} onClick={() => setReview(null)}>
                  Cancel
                </Button>
              </div>
            ) : null}
            <CoreTable>
              <CoreTableHeader>
                <CoreTableRow>
                  <CoreTableHead scope="col">Domain</CoreTableHead>
                  <CoreTableHead scope="col">Access</CoreTableHead>
                  <CoreTableHead scope="col">Decision</CoreTableHead>
                  {canManage ? <CoreTableHead scope="col">Change access</CoreTableHead> : null}
                </CoreTableRow>
              </CoreTableHeader>
              <CoreTableBody>
                {data.domains.map((domain) => (
                  <CoreTableRow key={domain.id}>
                    <CoreTableCell>{domain.label}</CoreTableCell>
                    <CoreTableCell>{labels[domain.role]}</CoreTableCell>
                    <CoreTableCell>
                      {domain.source === "explicit"
                        ? `Recorded ${new Date(domain.changedAt!).toLocaleString()}`
                        : domain.source === "invalid"
                          ? "Access policy requires repair"
                          : "Current membership"}
                    </CoreTableCell>
                    {canManage ? (
                      <CoreTableCell>
                        <ConsoleSelect
                          aria-label={`Access for ${domain.label}`}
                          className="mt-0 w-auto min-w-36"
                          value={domain.role}
                          disabled={busy || uncertain || Boolean(review)}
                          onChange={(event) => {
                            const role = event.target.value;
                            if (
                              role === "viewer" ||
                              role === "contributor" ||
                              role === "revoked"
                            ) {
                              setNotice(null);
                              setReview({
                                domainId: domain.id,
                                role,
                                revision: data.target.revision,
                              });
                            }
                          }}
                        >
                          <option value="revoked">No access</option>
                          <option value="viewer">Viewer</option>
                          <option value="contributor">Contributor</option>
                        </ConsoleSelect>
                      </CoreTableCell>
                    ) : null}
                  </CoreTableRow>
                ))}
              </CoreTableBody>
            </CoreTable>
            <p className="text-sm leading-6 text-muted-foreground">
              Current membership read: {new Date(data.observedAt).toLocaleString()}. Domain roles
              are separate from provider setup and data availability.
            </p>
          </>
        ) : null}
      </div>
    </Panel>
  );
}
function DomainRolesScope({ scope, readOnly }: { scope: string; readOnly: boolean }) {
  const [member, setMember] = useState("");
  return (
    <DomainRolesSession
      key={`${scope}:${member}`}
      scope={scope}
      member={member}
      selectMember={setMember}
      readOnly={readOnly}
    />
  );
}
export function DomainRoles({ readOnly = false }: { readOnly?: boolean } = {}) {
  const scope = useBoardScope();
  return scope ? (
    <DomainRolesScope key={`${scope}:${readOnly}`} scope={scope} readOnly={readOnly} />
  ) : (
    <Banner variant="warning" title="Workspace required">
      Select a workspace to review domain access.
    </Banner>
  );
}
