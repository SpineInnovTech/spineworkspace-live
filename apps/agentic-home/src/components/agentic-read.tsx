"use client";

import { useEffect, useState } from "react";

type ReadState = "loading" | "sign_in_required" | "access_denied" | "unavailable" | "ok";

type Section = {
  key: string;
  label: string;
};

function countOf(value: unknown): number | null {
  return Array.isArray(value) ? value.length : null;
}

function labelsOf(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 20).map((item, index) => {
    if (!item || typeof item !== "object") return `Record ${index + 1}`;
    const record = item as Record<string, unknown>;
    const name = [record.name, record.label, record.id].find((field) => typeof field === "string");
    return typeof name === "string" && name.trim() ? name : `Record ${index + 1}`;
  });
}

/**
 * Reads one same-origin Agentic Home API. A missing bearer is sign-in required.
 * The panel never fills rows when the API is empty or refused.
 */
export function AgenticRead({ path, sections }: { path: string; sections: readonly Section[] }) {
  const [state, setState] = useState<ReadState>("loading");
  const [body, setBody] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    let cancel = false;
    fetch(path, { credentials: "same-origin", headers: { accept: "application/json" } })
      .then(async (response) => {
        const data = (await response.json().catch(() => null)) as Record<string, unknown> | null;
        if (cancel) return;
        if (response.status === 401) setState("sign_in_required");
        else if (response.status === 403) setState("access_denied");
        else if (!response.ok || !data) setState("unavailable");
        else {
          setBody(data);
          setState("ok");
        }
      })
      .catch(() => {
        if (!cancel) setState("unavailable");
      });
    return () => {
      cancel = true;
    };
  }, [path]);

  if (state === "loading") {
    return <p className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-600">Loading.</p>;
  }
  if (state === "sign_in_required") {
    return (
      <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900">
        Sign-in required. This page calls {path} and does not show records without a verified session.
      </p>
    );
  }
  if (state === "access_denied") {
    return (
      <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-rose-900">
        Access denied for {path}.
      </p>
    );
  }
  if (state === "unavailable" || !body) {
    return (
      <p className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-rose-900">
        Unavailable. {path} did not return a readable result.
      </p>
    );
  }

  return (
    <div className="grid gap-3">
      {sections.map((section) => {
        const value = body[section.key];
        const count = countOf(value);
        const labels = labelsOf(value);
        return (
          <section key={section.key} className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold text-[#0B1B3A]">{section.label}</h2>
            {count === null ? (
              <p className="mt-2 text-slate-500">This response did not include {section.key}.</p>
            ) : count === 0 ? (
              <p className="mt-2 text-slate-500">No records.</p>
            ) : (
              <ul className="mt-2 list-disc pl-5 text-slate-700">
                {labels.map((label, index) => (
                  <li key={`${section.key}-${index}`}>{label}</li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
