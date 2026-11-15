/** Workbench / OpenNext Worker bindings (see apps/web/wrangler.jsonc). */
declare global {
  interface CloudflareEnv {
    GATEWAY?: Fetcher;
    /** SQL-canvas read boundary on the gateway worker (WorkerEntrypoint RPC). */
    PROJECTION_CANVAS?: {
      query(input: {
        op: "projections" | "context" | "canvas";
        bearerToken: string;
        requestOrigin?: string;
        correlationId?: string;
        path?: string;
        body?: unknown;
        canvas?: { viewPath?: string; projectionId?: string };
      }): Promise<{ status: number; body: unknown }>;
    };
  }
}

export {};
