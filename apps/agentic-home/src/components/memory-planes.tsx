"use client";

import { useEffect, useState } from "react";

type PlaneName = "organization" | "personal" | "agentic";

type Plane = {
  state?: unknown;
  items?: unknown;
  data?: unknown;
};

const PLANES: readonly PlaneName[] = ["organization", "personal", "agentic"];

function planeCount(plane: Plane | undefined): string {
  if (!plane) return "Missing";
  if (plane.state === "unavailable") return "Unavailable";
  if (Array.isArray(plane.items)) return plane.items.length === 0 ? "No records" : `${plane.items.length} records`;
  if (plane.data && typeof plane.data === "object") return "Returned";
  return "No records";
}

/** Three memory planes stay separate. Counts come only from GET /api/v1/memory. */
export function MemoryPlanes() {
  const [status, setStatus] = useState<"loading" | "sign_in_required" | "access_denied" | "unavailable" | "ok">("loading");
  const [planes, setPlanes] = useState<Partial<Record<PlaneName, Plane>>>({});

  useEffect(() => {
    let cancel = false;
    fetch("/api/v1/memory", { credentials: "same-origin", headers: { accept: "application/json" } })
      .then(async (response) => {
        const data = (await response.json().catch(() => null)) as { planes?: Partial<Record<PlaneName, Plane>> } | null;
        if (cancel) return;
        if (response.status === 401) setStatus("sign_in_required");
        else if (response.status === 403) setStatus("access_denied");
        else if (!response.ok || !data?.planes) setStatus("unavailable");
        else {
          setPlanes(data.planes);
          setStatus("ok");
        }
      })
      .catch(() => {
        if (!cancel) setStatus("unavailable");
      });
    return () => {
      cancel = true;
    };
  }, []);

  if (status === "loading") {
    return <p className="rounded-md border border-slate-200 bg-white px-3 py-2">Loading.</p>;
  }
  if (status === "sign_in_required") {
    return (
      <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900">
        Sign-in required. Organization, personal, and agentic memory stay unread.
      </p>
    );
  }
  if (status !== "ok") {
    return (
      <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-rose-900">
        {status === "access_denied" ? "Access denied." : "Unavailable."} Memory planes were not loaded.
      </p>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {PLANES.map((name) => (
        <section key={name} className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-semibold capitalize text-[#0B1B3A]">{name}</h2>
          <p className="mt-2 text-slate-600">{planeCount(planes[name])}</p>
        </section>
      ))}
    </div>
  );
}
