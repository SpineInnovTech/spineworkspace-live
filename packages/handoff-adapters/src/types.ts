import type { HandoffPackage } from "@integratewise/types";

export interface DispatchResult {
  kind: "download" | "endpoint";
  filename?: string;
  body?: string;
  status?: number;
  dispatched_at?: string;
}

export interface HandoffAdapter {
  name: string;
  serialize(pkg: HandoffPackage): string;
  dispatch(
    pkg: HandoffPackage,
    target: { mode: "download" | "endpoint"; url?: string }
  ): Promise<DispatchResult>;
}
