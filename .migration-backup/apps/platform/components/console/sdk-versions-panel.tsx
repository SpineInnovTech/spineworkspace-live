"use client";

import useSWR from "swr";
import { Banner, Panel, StatusPill } from "@spineworkspace/design-system/primitives";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";
import type { SdkPublication } from "@/app/api/v1/sdk/versions/route";

function parse(value: unknown): SdkPublication | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (typeof record.packageName !== "string") return null;
  if (!Array.isArray(record.versions)) return null;
  const versions = record.versions.filter(
    (entry): entry is { version: string; publishedAt: string } =>
      Boolean(
        entry &&
          typeof entry === "object" &&
          typeof (entry as { version?: unknown }).version === "string" &&
          typeof (entry as { publishedAt?: unknown }).publishedAt === "string"
      )
  );
  if (versions.length === 0) return null;
  return {
    packageName: record.packageName,
    latest: typeof record.latest === "string" ? record.latest : null,
    modifiedAt: typeof record.modifiedAt === "string" ? record.modifiedAt : null,
    versions,
  };
}

async function read([path, scope]: [string, string]): Promise<SdkPublication> {
  const response = await fetch(path, { headers: { [BOARD_SCOPE_HEADER]: scope }, cache: "no-store" });
  if (!response.ok)
    throw new Error(
      response.status === 401 ? "signed_out" : response.status === 403 ? "denied" : "sdk_registry_unavailable"
    );
  const body: unknown = await response.json();
  if (!body || typeof body !== "object" || !("data" in body)) throw new Error("sdk_registry_invalid");
  const data = parse((body as { data?: unknown }).data);
  if (!data) throw new Error("sdk_registry_invalid");
  return data;
}

/**
 * Published SDK versions from the public npm registry. This view reads publication state only;
 * publishing stays in the release process and no version is assumed when the registry is unreadable.
 */
export function SdkVersionsPanel({ scope }: { scope: string }) {
  const readState = useSWR(["/api/v1/sdk/versions", scope], read, {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  });
  const data = readState.error ? undefined : readState.data;

  return (
    <div className="space-y-4">
      {readState.error ? (
        <Banner variant="warning" title="SDK registry unavailable">
          The public npm registry could not be read. No published version is shown or assumed.
        </Banner>
      ) : null}
      {!readState.error && !data && readState.isLoading ? (
        <p role="status" className="text-sm leading-6 text-muted-foreground">Reading published SDK versions…</p>
      ) : null}
      {data ? (
        <Panel
          title="Published versions"
          description={`Public npm registry read for ${data.packageName}. A published version exists only because the release process published it.`}
        >
          <div className="flex flex-wrap items-center gap-3">
            {data.latest ? <StatusPill tone="success">latest {data.latest}</StatusPill> : null}
            {data.modifiedAt ? (
              <span className="text-sm leading-6 text-muted-foreground">
                last published {new Date(data.modifiedAt).toLocaleString("en-US")}
              </span>
            ) : null}
          </div>
          <ul className="mt-4 space-y-2">
            {data.versions.map((entry) => (
              <li
                key={entry.version}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3 text-sm leading-6 shadow-sm"
              >
                <span className="font-medium">{entry.version}</span>
                <span className="text-muted-foreground">
                  {new Date(entry.publishedAt).toLocaleString("en-US")}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}
