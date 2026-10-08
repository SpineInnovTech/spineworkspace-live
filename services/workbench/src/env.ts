export interface WorkbenchEnv {
  ASSETS?: Fetcher;
  GATEWAY?: Fetcher;
  /** Internal Spine reads — transport only; not a permission bypass. */
  SPINE?: Fetcher;
  CONTEXT?: Fetcher;
  CAPABILITY?: Fetcher;
  CONTINUITY?: Fetcher;
  /** Optional correlation / release metadata */
  WORKBENCH_RELEASE?: string;
}
