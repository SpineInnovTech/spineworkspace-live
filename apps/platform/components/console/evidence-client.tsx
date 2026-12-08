"use client";

import Link from "next/link";
import useSWR from "swr";
import { Banner, Button, consoleFieldLabelClass, Panel } from "@spineworkspace/design-system/primitives";
import { consoleRecordClass } from "./console-fields";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import { consoleLoginPath } from "@/lib/console-login";
import { TWIN_HOME_ROUTE } from "@/lib/console-navigation";

const messages: Record<string, string> = {
  authentication_required: "Sign in again to read this workspace.",
  forbidden: "Your current role does not allow this operation.",
  workspace_changed: "Your active workspace changed. Reload this page to continue.",
  owner_invalid_response:
    "The owner returned incomplete or mismatched evidence. Refresh to try again.",
  registration_invalid:
    "Enter a name and an HTTPS URL without credentials, query parameters, or a fragment.",
  owner_unavailable: "The service could not provide this evidence. Refresh to check again.",
  gateway_unavailable: "The workspace connection is unavailable. Refresh to check again.",
};

export class EvidenceReadError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export function isBlockedEvidenceRead(status: number | undefined): status is 401 | 403 | 409 {
  return status === 401 || status === 403 || status === 409;
}

export function EvidenceReadRecovery({ status, route }: { status: 401 | 403 | 409; route: string }) {
  const detail = status === 401
    ? { title: "Sign in to continue", text: "Your session could not be verified. Sign in again to return to this page.", action: "Sign in again", href: consoleLoginPath(route) }
    : status === 403
      ? { title: "Access denied", text: "You cannot read this evidence with your current workspace access. Review your access or ask a workspace administrator for help.", action: "Review your access", href: "/account" }
      : { title: "Workspace changed", text: "Reload this page to read evidence for the current workspace.", action: "Reload workspace view", href: route };

  return (
    <Banner variant={status === 403 ? "policy" : "warning"} title={detail.title}>
      <p>{detail.text}</p>
      <div className="mt-3">
        <Button asChild variant="outline" className="min-h-11">
          <a href={detail.href}>{detail.action}</a>
        </Button>
      </div>
    </Banner>
  );
}

export async function evidenceRequest<T>(
  scope: string,
  resource: string,
  body?: Record<string, unknown>
): Promise<T> {
  const response = await fetch(`/api/v1/console/${resource}`, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: { [BOARD_SCOPE_HEADER]: scope, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload || payload.scope !== scope) {
    const message = typeof payload?.error === "string" && Object.hasOwn(messages, payload.error)
      ? messages[payload.error]
      : "The operation could not be confirmed. Refresh before retrying.";
    throw new EvidenceReadError(
      response.ok ? (typeof payload?.scope === "string" ? 409 : 502) : response.status,
      message
    );
  }
  return (body ? payload : payload.data) as T;
}

export function useConsoleEvidence<T>(scope: string, resource: string) {
  return useSWR(
    ["console-evidence", scope, resource],
    ([, key, path]) => evidenceRequest<T>(key, path),
    {
      shouldRetryOnError: false,
      revalidateOnFocus: true,
    }
  );
}

export function EvidenceStatus({ error, loading }: { error: unknown; loading: boolean }) {
  if (error)
    return (
      <Banner variant="warning" title="Evidence could not be loaded">
        {error instanceof Error ? error.message : "Refresh to check the owner again."}
      </Banner>
    );
  if (loading)
    return (
      <div role="status" className={consoleRecordClass}>
        <p className="text-sm leading-6 text-muted-foreground">Reading workspace evidence…</p>
      </div>
    );
  return null;
}

export function RefreshEvidence({ refresh, pending }: { refresh: () => void; pending: boolean }) {
  return (
    <Button variant="outline" size="sm" disabled={pending} onClick={refresh}>
      {pending ? "Refreshing…" : "Refresh evidence"}
    </Button>
  );
}

export function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail: string;
}) {
  return (
    <Panel>
      <p className={consoleFieldLabelClass}>{label}</p>
      <p className="mt-2 font-mono text-lg font-semibold tabular-nums text-foreground">{value}</p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{detail}</p>
    </Panel>
  );
}

export function EvidenceLinks() {
  return (
    <nav aria-label="Continue in the platform" className="flex flex-wrap gap-4 text-sm leading-6">
      <Button asChild variant="link" className="h-auto px-0">
        <Link href="/integrate">Manage connections</Link>
      </Button>
      <Button asChild variant="link" className="h-auto px-0">
        <Link href="/integrate/activate">Open activation runs</Link>
      </Button>
      <Button asChild variant="link" className="h-auto px-0">
        <Link href={TWIN_HOME_ROUTE}>Continue with Twin</Link>
      </Button>
    </nav>
  );
}

export const label = (value: string) => value.replaceAll("_", " ").replaceAll("-", " ");
