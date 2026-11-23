"use client";

import Link from "next/link";
import useSWR from "swr";
import { Banner, Button, consoleFieldLabelClass, Panel } from "@spineworkspace/design-system/primitives";
import { consoleRecordClass } from "./console-fields";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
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
    throw new Error(
      messages[payload?.error] ?? "The operation could not be confirmed. Refresh before retrying."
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
