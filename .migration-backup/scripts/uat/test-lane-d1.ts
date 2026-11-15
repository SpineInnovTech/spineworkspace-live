/**
 * Test-lane-only D1 access for Seeded UAT scripts.
 *
 * Every call shells out to `wrangler d1 execute --remote` against ONE database
 * and refuses anything else. Hard guards:
 *   - database name must be the test-lane D1 and `wrangler d1 info` must report
 *     the pinned test uuid (a name can never silently resolve to another DB);
 *   - ENVIRONMENT / CF env / argv must not say prod;
 *   - generated SQL is linted: it must name the demo tenant and must never
 *     name Customer Zero.
 * Secrets are never read here; wrangler uses its own login.
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

export const TEST_D1 = {
  name: "integratewise-spine-test",
  uuid: "a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1",
} as const;

/** Known non-test D1 ids that must never be targeted (prod cache). */
const FORBIDDEN_D1_UUIDS = new Set(["ed1f534a-df1e-4783-8a74-8d6d70d067ff"]);

export const CUSTOMER_ZERO_TENANT_ID = "iw-customer-zero";

const repoRoot = resolve(new URL(".", import.meta.url).pathname, "../..");
const wranglerBin = join(repoRoot, "node_modules/.bin/wrangler");
// Run wrangler outside the repo so no wrangler.jsonc/toml env section is picked up.
const wranglerCwd = mkdtempSync(join(tmpdir(), "uat-d1-"));

export interface D1Options {
  /** Drop CLOUDFLARE_API_TOKEN so wrangler uses its OAuth login. */
  oauth: boolean;
}

export function assertNotProd(argv: string[]): void {
  const envFlags = [
    process.env.ENVIRONMENT,
    process.env.CLOUDFLARE_ENV,
    process.env.WRANGLER_ENV,
    process.env.NODE_ENV === "production" ? "prod" : undefined,
  ]
    .filter(Boolean)
    .map((v) => String(v).toLowerCase());
  if (envFlags.some((v) => v === "prod" || v === "production")) {
    throw new Error("refusing: environment says prod — Seeded UAT is test-lane only");
  }
  const joined = argv.join(" ").toLowerCase();
  if (/--env[= ]prod|--environment[= ]prod|production|spine-cache/.test(joined)) {
    throw new Error("refusing: prod target in arguments — Seeded UAT is test-lane only");
  }
}

function childEnv(opts: D1Options): NodeJS.ProcessEnv {
  const env = { ...process.env };
  if (opts.oauth) delete env.CLOUDFLARE_API_TOKEN;
  return env;
}

function wrangler(args: string[], opts: D1Options): string {
  try {
    return execFileSync(wranglerBin, args, {
      cwd: wranglerCwd,
      env: childEnv(opts),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch (err) {
    const e = err as { stdout?: string; stderr?: string };
    const detail = `${e.stdout ?? ""}\n${e.stderr ?? ""}`.trim().slice(-1500);
    throw new Error(`wrangler ${args.slice(0, 3).join(" ")} failed: ${detail}`);
  }
}

let verified = false;

/** Confirms the name resolves to the pinned test uuid before any statement runs. */
export function verifyTestD1(opts: D1Options): void {
  if (verified) return;
  const raw = wrangler(["d1", "info", TEST_D1.name, "--json"], opts);
  const info = JSON.parse(raw) as { uuid?: string };
  if (!info.uuid || FORBIDDEN_D1_UUIDS.has(info.uuid) || info.uuid !== TEST_D1.uuid) {
    throw new Error(
      `refusing: ${TEST_D1.name} resolved to ${info.uuid ?? "unknown"}, expected test uuid ${TEST_D1.uuid}`
    );
  }
  verified = true;
}

export function lintDemoSql(sql: string, demoTenantId: string): void {
  if (sql.includes(CUSTOMER_ZERO_TENANT_ID)) {
    throw new Error("refusing: generated SQL names Customer Zero");
  }
  for (const statement of splitStatements(sql)) {
    if (/^\s*(PRAGMA|SELECT)\b/i.test(statement)) continue;
    if (!statement.includes(`'${demoTenantId}'`)) {
      throw new Error(`refusing: write statement not scoped to demo tenant: ${statement.slice(0, 120)}`);
    }
    if (/^\s*DELETE\b/i.test(statement) && !/WHERE\s+(tenant_id|id)\s*=\s*'/i.test(statement)) {
      throw new Error(`refusing: DELETE without an exact demo-tenant predicate: ${statement.slice(0, 120)}`);
    }
  }
}

/** Splits on `;` outside single-quoted strings. */
export function splitStatements(sql: string): string[] {
  const out: string[] = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") quoted = !quoted;
    if (ch === ";" && !quoted) {
      if (current.trim()) out.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  if (current.trim()) out.push(current.trim());
  return out.filter((s) => !/^(--[^\n]*\n?\s*)+$/.test(s + "\n"));
}

export function sqlLiteral(value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("non-finite number in SQL");
    return String(value);
  }
  if (typeof value === "boolean") return value ? "1" : "0";
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return `'${text.replace(/'/g, "''")}'`;
}

/** Inline `?` placeholders (outside quotes) with escaped literals. */
export function inlineParams(sql: string, params: unknown[]): string {
  let out = "";
  let quoted = false;
  let index = 0;
  for (const ch of sql) {
    if (ch === "'") quoted = !quoted;
    if (ch === "?" && !quoted) {
      if (index >= params.length) throw new Error("too few SQL params");
      out += sqlLiteral(params[index++]);
      continue;
    }
    out += ch;
  }
  if (index !== params.length) throw new Error("too many SQL params");
  return out;
}

export type Row = Record<string, unknown>;

export function query(sql: string, opts: D1Options): Row[] {
  verifyTestD1(opts);
  const raw = wrangler(
    ["d1", "execute", TEST_D1.name, "--remote", "--json", "--command", sql],
    opts
  );
  const parsed = JSON.parse(raw) as Array<{ results?: Row[] }>;
  return parsed.flatMap((block) => block.results ?? []);
}

export function executeFile(sql: string, demoTenantId: string, opts: D1Options): void {
  lintDemoSql(sql, demoTenantId);
  verifyTestD1(opts);
  const dir = mkdtempSync(join(tmpdir(), "uat-seed-"));
  const file = join(dir, "seed.sql");
  writeFileSync(file, sql);
  wrangler(["d1", "execute", TEST_D1.name, "--remote", "--yes", "--file", file], opts);
}

/** `WorkspaceDb` adapter so the gateway's own provisioning function runs unchanged. */
export function workspaceDbAdapter(demoTenantId: string, demoUserId: string, opts: D1Options) {
  return {
    prepare(sql: string) {
      return {
        bind(...args: unknown[]) {
          const statement = inlineParams(sql, args);
          if (statement.includes(CUSTOMER_ZERO_TENANT_ID)) {
            throw new Error("refusing: provisioning statement names Customer Zero");
          }
          if (!/^\s*SELECT\b/i.test(statement) &&
              !statement.includes(`'${demoTenantId}'`) &&
              !statement.includes(`'${demoUserId}'`)) {
            throw new Error(`refusing: provisioning write not scoped to demo tenant: ${statement.slice(0, 120)}`);
          }
          return {
            async first<T = Row>(): Promise<T | null> {
              return (query(statement, opts)[0] as T | undefined) ?? null;
            },
            async run(): Promise<{ meta?: { changes?: number } }> {
              query(statement, opts);
              return { meta: {} };
            },
          };
        },
      };
    },
  };
}
