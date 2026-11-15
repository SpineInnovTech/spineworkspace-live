"use client";

import type { ComponentType } from "react";
import { getRuntimeDomainView } from "@/components/l1/domain-view-runtime-registry";

/** Compatibility entrypoint; canonical routes and older callers share one explicit registry. */
export { runtimeDomainViewMap as VIEW_COMPONENTS } from "@/components/l1/domain-view-runtime-registry";
export function resolveViewComponent(projectionId: string, viewId: string): ComponentType | null {
  return getRuntimeDomainView(projectionId, viewId) ?? null;
}
