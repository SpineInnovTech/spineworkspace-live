/** Workbench / OpenNext Worker bindings (see apps/web/wrangler.jsonc). */
declare global {
  interface CloudflareEnv {
    GATEWAY?: Fetcher;
  }
}

export {};
