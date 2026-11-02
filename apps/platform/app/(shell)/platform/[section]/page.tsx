"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { resolvePlatformSection, type PlatformSectionSource } from "@/lib/platform-sections";

type LoadState = "loading" | "ready" | "empty" | "denied" | "unavailable" | "unbound";

type Row = {
  id: string;
  title: string;
  detail: string;
};

const SOURCE_PATH: Record<Exclude<PlatformSectionSource, "unbound">, string> = {
  connections: "/api/v1/connections",
  discovery: "/api/v1/workspace/discovery",
  "mcp-pool": "/api/v1/connectors/mcp-pool",
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function text(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function rowsFromBody(source: Exclude<PlatformSectionSource, "unbound">, body: unknown): Row[] {
  const record = asRecord(body);
  if (!record) return [];

  if (source === "connections") {
    const connections = Array.isArray(record.connections) ? record.connections : [];
    return connections.flatMap((item) => {
      const row = asRecord(item);
      if (!row) return [];
      const provider = text(row.provider, "");
      if (!provider) return [];
      return [
        {
          id: provider,
          title: provider,
          detail: text(row.status, "reported"),
        },
      ];
    });
  }

  if (source === "discovery") {
    const navigation = Array.isArray(record.navigation) ? record.navigation : [];
    return navigation.flatMap((item) => {
      const row = asRecord(item);
      if (!row) return [];
      const id = text(row.id, "");
      const label = text(row.label, "");
      if (!id || !label) return [];
      return [
        {
          id,
          title: label,
          detail: row.enabled === false ? "disabled by Gateway" : text(row.href, "visible"),
        },
      ];
    });
  }

  const servers = Array.isArray(record.servers)
    ? record.servers
    : Array.isArray(record.mcpServers)
      ? record.mcpServers
      : null;
  if (!servers) return [];
  return servers.flatMap((item, index) => {
    const row = asRecord(item);
    const id = row ? text(row.id, text(row.name, "")) : "";
    if (!id) return [];
    return [
      {
        id: `${id}-${index}`,
        title: id,
        detail: row ? text(row.status, "in manifest") : "in manifest",
      },
    ];
  });
}

export default function PlatformSectionPage() {
  const params = useParams<{ section?: string | string[] }>();
  const raw = params?.section;
  const slug = Array.isArray(raw) ? raw[0] : raw;
  const section = resolvePlatformSection(slug);
  const [state, setState] = useState<LoadState>(section?.source === "unbound" ? "unbound" : "loading");
  const [rows, setRows] = useState<Row[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!section || section.source === "unbound") {
      setRows([]);
      setState("unbound");
      setNotice("No live source is bound for this section. Nothing was invented.");
      return;
    }

    const source = section.source;
    let cancelled = false;
    setState("loading");
    setNotice(null);
    fetch(SOURCE_PATH[source], { credentials: "include", cache: "no-store" })
      .then(async (response) => {
        if (cancelled) return;
        if (response.status === 401) {
          setRows([]);
          setState("denied");
          setNotice("Sign in to read this surface.");
          return;
        }
        if (!response.ok) {
          setRows([]);
          setState("unavailable");
          setNotice("The live source did not respond. No catalog was substituted.");
          return;
        }
        const next = rowsFromBody(source, await response.json());
        setRows(next);
        setState(next.length > 0 ? "ready" : "empty");
        setNotice(
          next.length > 0
            ? `${next.length} records from the live source.`
            : "The live source returned no records for this tenant."
        );
      })
      .catch(() => {
        if (cancelled) return;
        setRows([]);
        setState("unavailable");
        setNotice("The live source is unreachable. No catalog was substituted.");
      });

    return () => {
      cancelled = true;
    };
  }, [section]);

  const title = section?.title ?? "Unknown surface";
  const description = section?.description ?? "This path is not a control-plane section.";

  return (
    <div className="space-y-6 p-8">
      <header className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Platform
        </p>
        <h1 className="text-2xl font-semibold text-foreground text-balance">{title}</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </header>

      <p className="text-sm text-muted-foreground" role="status">
        {state === "loading" ? "Loading the live source." : notice}
      </p>

      {rows.length > 0 ? (
        <ul className="grid gap-3">
          {rows.map((row) => (
            <li key={row.id} className="rounded-lg border border-border bg-card p-4">
              <p className="font-medium text-card-foreground">{row.title}</p>
              <p className="text-sm text-muted-foreground">{row.detail}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
