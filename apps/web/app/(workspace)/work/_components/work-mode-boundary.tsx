"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { canonicalProductPath, canonicalWorkbenchMode } from "@spineworkspace/workbench-config";

/** Validate presentation syntax here; the authorized route runtime owns mode availability. */
export function WorkModeBoundary({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const query = useSearchParams();
  const mode = query.get("mode") ?? query.get("surface");
  if (canonicalWorkbenchMode(mode)) return children;

  const supportedQuery = new URLSearchParams(query);
  supportedQuery.delete("mode");
  supportedQuery.delete("surface");
  const supportedPath = canonicalProductPath(pathname + (supportedQuery.size ? `?${supportedQuery}` : "")) ?? "/work";
  return <section role="status" className="mx-auto max-w-3xl space-y-4 p-8">
    <h1 className="text-xl font-semibold">Work mode unavailable</h1>
    <p>The requested mode has no active integration. Your work context is retained in the supported Work view.</p>
    <Link href={supportedPath} className="underline">Open supported Work view</Link>
  </section>;
}
