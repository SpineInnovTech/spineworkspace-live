import js from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";

/** @type {import('eslint').Linter.FlatConfig[]} */
export default [
  js.configs.recommended,
  // tseslint must come AFTER the base config — it disables no-undef for TS
  // files (the compiler resolves type names; the base rule false-positives
  // on Workers types like Fetcher/AnalyticsEngine).
  ...tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    rules: {
      // Disable base no-unused-vars in favor of @typescript-eslint/no-unused-vars
      // which understands TypeScript patterns like private constructor params
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
        },
      ],
    },
    languageOptions: {
      parserOptions: {
        // Anchors tsconfig resolution at the repo root so the IDE's
        // typescript-eslint projectService stops reporting
        // "multiple candidate TSConfigRootDirs" on files that live under
        // several package tsconfigs. No effect on the CLI lint run, which
        // uses non-type-aware rules.
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        // Workers / Cloudflare runtime globals
        fetch: "readonly",
        Response: "readonly",
        Request: "readonly",
        Headers: "readonly",
        URL: "readonly",
        URLSearchParams: "readonly",
        AbortController: "readonly",
        AbortSignal: "readonly",
        ReadableStream: "readonly",
        WritableStream: "readonly",
        TransformStream: "readonly",
        FormData: "readonly",
        File: "readonly",
        Blob: "readonly",
        TextEncoder: "readonly",
        TextDecoder: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly",
        crypto: "readonly",
        btoa: "readonly",
        atob: "readonly",
        CryptoKey: "readonly",
        BufferSource: "readonly",
        HeadersInit: "readonly",
        window: "readonly",
        document: "readonly",
        navigator: "readonly",
        location: "readonly",
        localStorage: "readonly",
        sessionStorage: "readonly",
        console: "readonly",
        structuredClone: "readonly",
        process: "readonly",
        // Workers types
        D1Database: "readonly",
        KVNamespace: "readonly",
        R2Bucket: "readonly",
        DurableObjectNamespace: "readonly",
        DurableObjectState: "readonly",
        DurableObject: "readonly",
        ExecutionContext: "readonly",
        ScheduledEvent: "readonly",
        Queue: "readonly",
        MessageBatch: "readonly",
        VectorizeIndex: "readonly",
        AI: "readonly",
        Hyperdrive: "readonly",
        Env: "readonly",
      },
    },
  },
  {
    // apps/web carries a large surface of untyped API responses and JSON
    // payloads (legacy fetches, provider callbacks, projection rows) where
    // `any` is the current boundary type. Surfaced as warnings — the typed
    // audit to replace them with real contracts is tracked as debt, not
    // silently allowed. New code should still write real types.
    files: ["apps/web/**"],
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/build/**",
      "**/.next/**",
      "**/.open-next/**",
      "**/.turbo/**",
      "**/next-env.d.ts",
      "**/worker-configuration.d.ts",
      "**/cloudflare-env.d.ts",
      "**/reference/**",
      "**/spineworkspace-complete/**",
      "**/iw-continuity-bridge/**",
      "*.config.js",
      "*.config.ts",
      "*.md",
    ],
  },
];
