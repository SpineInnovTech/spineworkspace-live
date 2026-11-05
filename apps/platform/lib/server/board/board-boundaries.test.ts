import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Architecture boundary for the Platform Board.
 *
 * Canon: ADR-2026-09-04-12 (Projection Engine is the sole composer),
 * ADR-2026-09-15-01 invariant 5 (projection boundary) and invariant 8
 * (Business Context and KPIs are the core Spine).
 *
 * The Board receives projections. It does not read persistence models, hold
 * credentials or provider access, execute through MCP, compute KPIs or emit
 * signals. These checks fail the build if that changes.
 */

const BOARD_DIR = __dirname;
const COMPONENTS_DIR = join(__dirname, "..", "..", "..", "components", "board");

function sources(dir: string): { file: string; text: string }[] {
  return readdirSync(dir)
    .filter((name) => /\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name))
    .map((name) => ({ file: name, text: readFileSync(join(dir, name), "utf8") }));
}

const serverFiles = sources(BOARD_DIR);
const componentFiles = sources(COMPONENTS_DIR);
const allFiles = [...serverFiles, ...componentFiles];

describe("board stays on the projection side of the boundary", () => {
  it("imports a store client only in db.ts", () => {
    const storeClients = /from\s+["'](pg|@neondatabase\/[^"']+|@supabase\/[^"']+|redis|ioredis|mysql2?|mongodb)["']/;
    const offenders = allFiles.filter((f) => f.file !== "db.ts" && storeClients.test(f.text));
    expect(offenders.map((f) => f.file)).toEqual([]);
  });

  it("queries its own store only from config.ts and audit.ts", () => {
    const offenders = serverFiles.filter(
      (f) => /import\s*\{[^}]*\bquery\b[^}]*\}\s*from\s*["']\.\/db["']/.test(f.text)
    );
    expect(offenders.map((f) => f.file).sort()).toEqual(["audit.ts", "config.ts"]);
  });

  it("only touches its own platform_board schema in SQL", () => {
    const foreignSchema =
      /\b(?:FROM|JOIN|INTO|UPDATE)\s+(?!platform_board\b)(spine|sales|cs|support|marketing|product|finance|legal|hr|revops|platform|industry_\w+)\.\w+/i;
    const offenders = serverFiles.filter((f) => foreignSchema.test(f.text));
    expect(offenders.map((f) => f.file)).toEqual([]);
  });

  it("holds no credential, secret or provider token", () => {
    const secrets =
      /process\.env\.[A-Z0-9_]*(SECRET|PASSWORD|PRIVATE_KEY|API_KEY|ACCESS_TOKEN|CLIENT_SECRET)[A-Z0-9_]*/;
    const offenders = allFiles.filter((f) => secrets.test(f.text));
    expect(offenders.map((f) => f.file)).toEqual([]);
  });

  it("has no direct MCP execution authority", () => {
    const mcp = /@modelcontextprotocol|tools\/call|callTool\s*\(|mcp[-_]?pool.*execute/i;
    const offenders = allFiles.filter((f) => mcp.test(f.text));
    expect(offenders.map((f) => f.file)).toEqual([]);
  });

  it("does not compute KPIs or emit signals", () => {
    const computing =
      /\b(computeKpi|evaluateKpi|calculateKpi|scoreKpi|emitSignal|createSignal|writeSignal|generateSignal)\b/;
    const offenders = allFiles.filter((f) => computing.test(f.text));
    expect(offenders.map((f) => f.file)).toEqual([]);
  });

  it("does not promote memory or write canonical truth", () => {
    const promoting = /\b(promoteMemory|commitCanonical|writeCanonical|upsertSpine|writeSpine)\b/;
    const offenders = allFiles.filter((f) => promoting.test(f.text));
    expect(offenders.map((f) => f.file)).toEqual([]);
  });

  it("never lets the browser bundle import server-only store modules", () => {
    const offenders = componentFiles.filter((f) => /from\s+["']@\/lib\/server\//.test(f.text));
    expect(offenders.map((f) => f.file)).toEqual([]);
  });
});
