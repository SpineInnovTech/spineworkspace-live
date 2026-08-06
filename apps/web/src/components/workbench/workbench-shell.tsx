"use client";

/**
 * Workbench shell.
 *
 * One surface. Role and context select what is *projected* onto it; they never
 * create a separate product or navigation model (Architecture §2.4). No
 * `L1`/`L2`/`L4`/`L7` appears here or in user-facing copy.
 *
 * Twin is absent from navigation deliberately — it is reached through the four
 * canonical controls, not as a sidebar destination (Twin Law).
 *
 * Navigation sections and their disabled-reasons come from the Gateway. The
 * shell renders that decision; it does not re-derive access, because a second
 * opinion in the browser is how the two drift apart.
 */

import type { ReactNode } from "react";

import { isGatewayConfigured } from "@/lib/iw-api-url";
import { toReadFailure } from "@/lib/workbench/client";
import type { NavigationItem } from "@/lib/workbench/contract";
import {
  useWorkbenchShellState,
  useWorkspaceDiscovery,
} from "@/lib/workbench/use-workbench";

import { NavItemButton } from "./capability-action";
import { DegradedNotice, FreshnessBadge, HealthRow } from "./provenance";

export interface WorkbenchShellProps {
  tenantId?: string;
  activeRoute?: string;
  onNavigate?: (item: NavigationItem) => void;
  children?: ReactNode;
}

export function WorkbenchShell({
  tenantId,
  activeRoute,
  onNavigate,
  children,
}: WorkbenchShellProps) {
  const query = useWorkspaceDiscovery(tenantId);
  const shell = useWorkbenchShellState(query.data);

  // A missing Gateway URL is a deployment fault, not a user error. Saying so
  // beats rendering an empty workspace that reads as "you have no work".
  if (!isGatewayConfigured()) {
    return (
      <ShellMessage
        title="Workspace not configured"
        detail="This deployment has no Gateway URL. Canonical data is only reachable through the Gateway, so nothing can load until it is set."
      />
    );
  }

  if (query.isPending) return <ShellSkeleton />;

  if (query.isError) {
    const failure = toReadFailure(query.error);
    return (
      <ShellMessage
        title={
          failure.kind === "unauthenticated"
            ? "Session could not be verified"
            : failure.kind === "contract"
              ? "Workspace contract mismatch"
              : "Workspace unavailable"
        }
        detail={failure.message}
        onRetry={failure.retryable ? () => query.refetch() : undefined}
      />
    );
  }

  const response = query.data;
  const { data } = response;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3">
          <p className="truncate text-sm font-semibold text-slate-900">Workbench</p>
          <p className="truncate text-xs text-slate-500">{response.tenantId}</p>
          <div className="mt-2">
            <FreshnessBadge continuity={data.continuity} />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Workbench">
          {shell.sections.map((section) => (
            <div key={section.id} className="mb-4">
              <p className="px-2 pb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                {section.label}
              </p>
              <ul className="space-y-0.5">
                {section.items.map((item) => (
                  <li key={item.id}>
                    <NavItemButton
                      item={item}
                      active={item.route === activeRoute}
                      onSelect={onNavigate}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="space-y-2 border-t border-slate-200 px-4 py-3">
          {shell.awaitingFirstConnector && (
            <p className="text-xs text-amber-700">
              No sources connected yet — views will stay empty until one is.
            </p>
          )}
          <HealthRow health={data.health} />
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="space-y-3 px-6 py-5">
          <DegradedNotice state={response.state} errors={shell.degradedInputs} />

          {shell.capabilitiesUnresolved && (
            <p className="text-xs text-slate-500">
              Actions are limited: no capability resolver is wired to discovery yet, so
              this workspace cannot confirm what you are permitted to do. Nothing here is
              being denied — it is unknown.
            </p>
          )}

          {children}
        </div>
      </main>
    </div>
  );
}

// ─── States ──────────────────────────────────────────────────────────────────

function ShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-slate-50" aria-busy="true" aria-live="polite">
      <div className="w-60 shrink-0 border-r border-slate-200 bg-white p-4">
        <div className="mb-4 h-8 animate-pulse rounded bg-slate-100" />
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="mb-1.5 h-7 animate-pulse rounded bg-slate-100" />
        ))}
      </div>
      <div className="flex-1 p-6">
        <div className="h-8 w-64 animate-pulse rounded bg-slate-100" />
      </div>
      <span className="sr-only">Loading your workspace</span>
    </div>
  );
}

function ShellMessage({
  title,
  detail,
  onRetry,
}: {
  title: string;
  detail: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div role="alert" className="max-w-md rounded-lg border border-red-200 bg-red-50 p-5">
        <h1 className="text-base font-semibold text-red-900">{title}</h1>
        <p className="mt-1 text-sm text-red-800">{detail}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
