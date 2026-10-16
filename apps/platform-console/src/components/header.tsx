"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getConsoleContext, type ConsoleContext } from "@/lib/estate-api";

interface HeaderProps {
  organization?: string;
  workspace?: string;
  environment?: string;
  approvalsCount?: number;
  alertsCount?: number;
}

function shown(value?: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "—";
}

export function Header({
  organization,
  workspace,
  environment,
  approvalsCount,
  alertsCount,
}: HeaderProps) {
  return (
    <header className="bg-[var(--iw-bg-card)] border-b border-[var(--iw-border)] sticky top-0 z-40">
      <div className="flex items-center justify-between px-6 py-4 gap-4">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <span className="px-3 py-2 rounded-lg bg-[var(--iw-bg-secondary)] text-sm font-semibold text-[var(--iw-text-primary)]">
            Founder Console
          </span>
          <div className="flex items-center gap-2 text-sm text-[var(--iw-text-muted)] border-l border-[var(--iw-border)] pl-4 min-w-0">
            <span className="truncate">{shown(organization)}</span>
            <span>•</span>
            <span className="truncate">{shown(workspace)}</span>
            <span>•</span>
            <span className="truncate">{shown(environment)}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/approvals"
            className="p-2 hover:bg-[var(--iw-bg-hover)] rounded-lg transition-colors relative block"
            title="Consequential Approvals"
          >
            <span className="text-lg">✅</span>
            {typeof approvalsCount === "number" && approvalsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--iw-warning)] text-[var(--iw-text-inverse)] text-xs rounded-full flex items-center justify-center font-bold">
                {approvalsCount}
              </span>
            )}
          </Link>

          <Link
            href="/status"
            className="p-2 hover:bg-[var(--iw-bg-hover)] rounded-lg transition-colors relative block"
            title="Estate Status & Health"
          >
            <span className="text-lg">🔔</span>
            {typeof alertsCount === "number" && alertsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[var(--iw-danger)] text-[var(--iw-text-inverse)] text-xs rounded-full flex items-center justify-center font-bold">
                {alertsCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function ConsoleHeader({
  approvalsCount,
  alertsCount,
}: {
  approvalsCount?: number;
  alertsCount?: number;
}) {
  const [ctx, setCtx] = useState<ConsoleContext>({});

  useEffect(() => {
    let cancelled = false;
    getConsoleContext().then((next) => {
      if (!cancelled) setCtx(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Header
      organization={ctx.organization}
      workspace={ctx.workspace}
      environment={ctx.environment}
      approvalsCount={approvalsCount}
      alertsCount={alertsCount}
    />
  );
}
