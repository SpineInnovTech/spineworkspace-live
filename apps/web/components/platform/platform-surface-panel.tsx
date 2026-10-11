"use client";

import { useEffect, useState } from "react";

export interface PlatformSurfaceRowView {
  id: string;
  title: string;
  description: string;
  status: string;
  kind: string;
}

type PanelState = "loading" | "ready" | "empty" | "denied" | "unavailable";

export function PlatformSurfacePanel({
  section,
  empty = "Nothing is recorded for this tenant.",
}: {
  section: string;
  empty?: string;
}) {
  const [rows, setRows] = useState<PlatformSurfaceRowView[]>([]);
  const [state, setState] = useState<PanelState>("loading");

  useEffect(() => {
    let cancelled = false;
    setState("loading");
    const url = `/_workbench/assembled-route?route=platform&section=${encodeURIComponent(section)}&hydration=operational`;
    fetch(url, { credentials: "include" })
      .then(async (response) => {
        if (cancelled) return;
        if (response.status === 401 || response.status === 403) {
          setRows([]);
          setState("denied");
          return;
        }
        if (!response.ok) {
          setRows([]);
          setState("unavailable");
          return;
        }
        const body = (await response.json()) as {
          authorization?: string;
          fabric?: { status?: string; data?: PlatformSurfaceRowView[] };
        };
        if (body.authorization === "denied") {
          setRows([]);
          setState("denied");
          return;
        }
        const slice = body.fabric;
        if (!slice || slice.status === "unavailable") {
          setRows([]);
          setState("unavailable");
          return;
        }
        const next = Array.isArray(slice.data) ? slice.data : [];
        setRows(next);
        setState(next.length > 0 ? "ready" : "empty");
      })
      .catch(() => {
        if (cancelled) return;
        setRows([]);
        setState("unavailable");
      });
    return () => {
      cancelled = true;
    };
  }, [section]);

  if (state === "loading") {
    return <p className="text-sm text-muted-foreground">Loading records for this tenant…</p>;
  }
  if (state === "denied") {
    return <p className="text-sm text-muted-foreground">Sign in to read this tenant's records.</p>;
  }
  if (state === "unavailable") {
    return (
      <p className="text-sm text-muted-foreground">
        This surface could not be read. No catalog was substituted.
      </p>
    );
  }
  if (state === "empty") {
    return <p className="text-sm text-muted-foreground">{empty}</p>;
  }

  return (
    <ul className="divide-y rounded-md border text-sm">
      {rows.map((row) => (
        <li key={row.id} className="px-3 py-3">
          <p className="font-medium">{row.title}</p>
          <p className="text-xs text-muted-foreground">
            {row.kind.split("_").join(" ")} · {row.status}
          </p>
          <p className="mt-1 text-muted-foreground">{row.description}</p>
        </li>
      ))}
    </ul>
  );
}
