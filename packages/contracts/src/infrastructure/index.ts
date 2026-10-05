export * from "./workflow";
export * from "./model-gateway";
export * from "./object-store";
export * from "./vector-index";
export * from "./event-log";
export * from "./sql-store";

/** Reserved — implement when Sandbox capability is wired. */
export type ExecutionSandbox = {
  run(input: { code: string; language: string; correlationId: string }): Promise<{
    stdout: string;
    stderr: string;
    exitCode: number;
  }>;
};

/** Reserved — implement when Browser Run capability is wired. */
export type BrowserExecutor = {
  run(input: { url: string; script: string; correlationId: string }): Promise<{
    result: unknown;
    screenshots?: Uint8Array[];
  }>;
};
