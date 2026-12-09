"use client";

import Link from "next/link";
import { Boxes, Fingerprint, LayoutGrid, Plug, ShieldCheck, Users } from "lucide-react";
import {
  Button,
  errorState,
  denied,
  ok,
  Panel,
  SourceStamp,
  StateSurface,
  StatusDot,
  unbound,
  type OperationalState,
} from "@spineworkspace/design-system/primitives";
import { useDiscovery, type DiscoveryScope } from "@/lib/hooks/use-discovery";
import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";

interface ReadinessItem {
  id: keyof typeof stepIcons;
  label: string;
  state: "ready" | "pending" | "blocked";
  detail: string;
  href?: string;
}

function toState(
  discovery: WorkspaceDiscoveryProjection | null,
  status: ReturnType<typeof useDiscovery>["state"],
  error: Error | null
): OperationalState<WorkspaceDiscoveryProjection> | "loading" {
  const src = {
    name: "gateway /api/v1/workspace/discovery",
    contract: "WorkspaceDiscoveryProjection v1.0",
  };
  if (status === "loading") return "loading";
  if (status === "unauthenticated") return denied(src, "session");
  if (status === "no-membership") return denied(src, "workspace membership");
  if (status === "error") {
    const message = error?.message ?? "Discovery request failed";
    if (/gateway_not_configured|503/.test(message)) {
      return unbound("Workspace discovery", "Set IW_GATEWAY_URL so the Gateway can serve discovery.");
    }
    return errorState(src, "Gateway discovery", message);
  }
  if (!discovery) return errorState(src, "Gateway discovery", "Empty projection");
  return ok(discovery, src);
}

function deriveItems(d: WorkspaceDiscoveryProjection): ReadinessItem[] {
  const nav = (d.navigation ?? []) as Array<{ id: string; enabled: boolean }>;
  const caps = (d.capabilities ?? []) as Array<{ id: string; enabled: boolean }>;
  const enabledNav = nav.filter((n) => n.enabled).length;
  // Unavailable connector sources are named by the Gateway's error; an empty
  // list with resolved counts is a confirmed-empty workspace, not a failure.
  const connectorError = d.errors?.connectors;
  const counts = d.connectorCounts;
  return [
    {
      id: "identity",
      label: "Identity resolved",
      state: d.userId ? "ready" : "blocked",
      detail: d.userId ? `${d.userId} · ${d.role}` : "No principal in projection",
      href: "/account",
    },
    {
      id: "tenant",
      label: "Tenant and workspace bound",
      state: d.tenantId && d.workspaceId ? "ready" : "blocked",
      detail: `${d.tenantId} / ${d.workspaceId}`,
      href: "/admin/organizations",
    },
    {
      id: "navigation",
      label: "Gateway navigation published",
      state: nav.length > 0 ? "ready" : "pending",
      detail: nav.length > 0 ? `${enabledNav} of ${nav.length} entries enabled` : "Gateway returned no navigation",
    },
    {
      id: "capabilities",
      label: "Capabilities projected",
      state: caps.length > 0 ? "ready" : "pending",
      detail: caps.length > 0 ? `${caps.length} published` : "No capabilities projected for this workspace",
      href: "/capabilities",
    },
    {
      id: "connectors",
      label: "Connector sources resolved",
      state: connectorError ? "blocked" : counts ? "ready" : "pending",
      detail: connectorError
        ? `Sources unavailable: ${connectorError}`
        : counts
          ? `${counts.connected} connected · ${counts.available} available · ${counts.degraded} degraded`
          : "Connector counts not reported",
      href: "/integrate",
    },
    {
      id: "entitlement",
      label: "Entitlement resolved",
      state: d.entitlement && d.entitlement !== "unknown" ? "ready" : "pending",
      detail: d.entitlement && d.entitlement !== "unknown" ? d.entitlement : "Tenancy service has not asserted entitlement",
      href: "/admin/billing",
    },
  ];
}

const tone = { ready: "success", pending: "warning", blocked: "danger" } as const;
const resultLabel = { ready: "Confirmed", pending: "Pending", blocked: "Blocked" } as const;
const stepColor = { ready: "bg-success-muted text-success-muted-foreground", pending: "bg-warning-muted text-warning-muted-foreground", blocked: "bg-danger-muted text-danger-muted-foreground" } as const;
const stepIcons = { identity: Fingerprint, tenant: Users, navigation: LayoutGrid, capabilities: Boxes, connectors: Plug, entitlement: ShieldCheck };

export function ReadinessClient({ scope, full = false }: { scope: DiscoveryScope; full?: boolean }) {
  const { discovery, state: status, error } = useDiscovery(scope);
  const state = toState(discovery, status, error);

  return (
    <Panel
      title={full ? "Readiness Checklist" : "Readiness"}
      description="What the Gateway says about this workspace."
      actions={
        !full ? (
          <Button asChild variant="link" className="h-auto px-0">
            <Link href="/readiness">Full checklist</Link>
          </Button>
        ) : undefined
      }
    >
      {state === "loading" ? (
        <ul className="flex flex-col gap-2" aria-busy="true" aria-label="Loading readiness">
          {[0, 1, 2].map((i) => (
            <li key={i} className="h-7 animate-pulse rounded bg-muted" />
          ))}
        </ul>
      ) : (
        <StateSurface
          state={state}
          compact
          bindAction={
            <Button asChild variant="link" className="h-auto px-0">
              <Link href="/integrate/activate">Activation Hub</Link>
            </Button>
          }
        >
          {(d) => {
            const items = deriveItems(d);
            const confirmed = items.filter((item) => item.state === "ready").length;
            const degraded = d.state === "degraded" || d.state === "partial";
            const errors = Object.entries(d.errors ?? {});
            return (
              <div className="flex flex-col gap-3">
                {degraded ? (
                  <div
                    role="status"
                    className="rounded-md border border-border bg-warning-muted px-3 py-2 text-warning-muted-foreground"
                  >
                    <p className="text-sm font-medium">
                      {d.state === "degraded"
                        ? "Discovery is degraded — some sources could not be resolved."
                        : "Discovery is partial — some sources have not confirmed yet."}
                    </p>
                    {errors.length > 0 ? (
                      <ul className="mt-1 list-inside list-disc text-xs">
                        {errors.map(([source, message]) => (
                          <li key={source}>
                            {source}: {message}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ) : null}
                {full ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
                    <p className="text-sm font-semibold text-foreground">{confirmed} of {items.length} checks confirmed</p>
                    <p className="text-xs text-muted-foreground">Based on this workspace&apos;s current Gateway response.</p>
                  </div>
                ) : null}
                <ol aria-label="Workspace readiness checks" className={full ? "flex flex-col py-3" : "flex flex-col divide-y divide-border"}>
                  {items.map((it, i) => {
                    const Icon = stepIcons[it.id];
                    return (
                      <li key={it.id} className={`relative flex min-w-0 items-start gap-3 text-sm ${full ? "pb-7 last:pb-0 sm:gap-4" : "py-3"}`}>
                        {full ? <div className="relative flex w-8 shrink-0 self-stretch justify-center" aria-hidden="true">
                          {i < items.length - 1 ? <span className="absolute -bottom-7 top-8 w-px bg-border" /> : null}
                          <span className={`relative grid size-8 place-items-center rounded-full font-mono text-xs font-semibold ${stepColor[it.state]}`}>{i + 1}</span>
                        </div> : null}
                        <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-1 sm:gap-x-4">
                          <span className="flex min-w-0 items-start gap-2 font-medium leading-5 text-foreground">
                            {full && Icon ? <Icon className="mt-0.5 hidden size-4 shrink-0 text-muted-foreground sm:block" aria-hidden="true" /> : null}{it.label}
                          </span>
                          <span className={`inline-flex items-center gap-1.5 justify-self-end self-start whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${stepColor[it.state]}`}>
                            <StatusDot tone={tone[it.state]} />{resultLabel[it.state]}
                          </span>
                          <span className="min-w-0 wrap-break-word font-mono text-xs leading-5 text-muted-foreground">{it.detail}</span>
                          {it.href ? <Button asChild variant="link" className="h-auto justify-self-end px-0"><Link href={it.href} aria-label={`Open ${it.label}`}>Open</Link></Button> : null}
                        </div>
                      </li>
                    );
                  })}
                </ol>
                <SourceStamp
                  source={{
                    name: "gateway /api/v1/workspace/discovery",
                    contract: `trace ${d.traceId}`,
                  }}
                />
              </div>
            );
          }}
        </StateSurface>
      )}
    </Panel>
  );
}
