"use client";

import { useEffect, useState } from "react";

export type SpineRow = {
  id?: string;
  name?: string;
  status?: string;
  data?: Record<string, unknown>;
};

export type SpineLoad = "loading" | "ready" | "empty" | "denied" | "unavailable";

type SpinePayload = {
  businessContext?: { work?: SpineRow[]; signals?: SpineRow[] };
  degraded?: boolean;
};

/**
 * Owner-scoped or workspace canonical Business Context.
 * Denied and degraded stay distinct from an honest empty list.
 */
export function useSpineBusinessContext(mine: boolean): {
  status: SpineLoad;
  work: SpineRow[];
  signals: SpineRow[];
  reload: () => void;
} {
  const [status, setStatus] = useState<SpineLoad>("loading");
  const [work, setWork] = useState<SpineRow[]>([]);
  const [signals, setSignals] = useState<SpineRow[]>([]);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const query = mine ? "?mine=true" : "";
    fetch(`/api/spine/business-context${query}`)
      .then(async (response) => {
        if (response.status === 401 || response.status === 403) {
          if (!cancelled) setStatus("denied");
          return null;
        }
        if (!response.ok) throw new Error(String(response.status));
        return (await response.json()) as SpinePayload;
      })
      .then((data) => {
        if (cancelled || data === null) return;
        if (!data || data.degraded) {
          setWork([]);
          setSignals([]);
          setStatus("unavailable");
          return;
        }
        const nextWork = data.businessContext?.work ?? [];
        const nextSignals = data.businessContext?.signals ?? [];
        setWork(nextWork);
        setSignals(nextSignals);
        setStatus(nextWork.length + nextSignals.length === 0 ? "empty" : "ready");
      })
      .catch(() => {
        if (!cancelled) {
          setWork([]);
          setSignals([]);
          setStatus("unavailable");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [mine, revision]);

  return {
    status,
    work,
    signals,
    reload: () => setRevision((r) => r + 1),
  };
}

/** Queue is blocked, waiting, or explicitly queue-typed work — not every task. */
export function isQueueWork(row: SpineRow): boolean {
  const workType = String(row.data?.work_type ?? "");
  const status = String(row.data?.status ?? row.status ?? "");
  return /queue/i.test(workType) || status === "blocked" || status.startsWith("waiting");
}
