export interface TwinContextViewOption {
  id: string;
  path: string;
  type: string;
  label: string;
}

export interface TwinContextRecordOption {
  id: string;
  type: string;
  label: string;
}

export interface TwinContextRecordRef {
  projection: string;
  view: string;
  id: string;
  type: string;
}

export interface TwinContextSummary {
  label: string;
  observedAt: string;
  assembledAt: string;
  freshness: "live" | "recent" | "stale" | "historical";
}
