"use client";

import Link from "next/link";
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
  id: string;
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
      id: "entitlement",
      label: "Entitlement resolved",
      state: d.entitlement && d.entitlement !== "unknown" ? "ready" : "pending",
      detail: d.entitlement && d.entitlement !== "unknown" ? d.entitlement : "Tenancy service has not asserted entitlement",
      href: "/admin/billing",
    },
  ];
}

const tone = { ready: "success", pending: "warning", blocked: "danger" } as const;

export function ReadinessClient({ scope, full = false }: { scope: DiscoveryScope; full?: boolean }) {
  const { discovery, state: status, error } = useDiscovery(scope);
  const state = toState(discovery, status, error);

  return (
    <Panel
      title="Readiness"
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
            return (
              <div className="flex flex-col gap-3">
                <ul className="flex flex-col divide-y divide-border">
                  {items.map((it) => (
                    <li key={it.id} className="flex items-center gap-3 py-2 text-sm leading-6">
                      <StatusDot tone={tone[it.state]} />
                      <span className="font-medium text-foreground">{it.label}</span>
                      <span className="min-w-0 flex-1 truncate font-mono text-sm leading-6 text-muted-foreground">
                        {it.detail}
                      </span>
                      {it.href ? (
                        <Button asChild variant="link" className="h-auto shrink-0 px-0">
                          <Link href={it.href}>Open</Link>
                        </Button>
                      ) : null}
                    </li>
                  ))}
                </ul>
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
