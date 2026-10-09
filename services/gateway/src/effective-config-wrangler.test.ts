import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function table(toml: string, header: string): string {
  const at = toml.indexOf(`\n${header}\n`);
  if (at < 0) throw new Error(`missing ${header}`);
  const rest = toml.slice(at + header.length + 2);
  const next = rest.search(/\n\[/);
  return next < 0 ? rest : rest.slice(0, next);
}

describe("gateway wrangler compiled-config pin", () => {
  const toml = readFileSync(resolve(import.meta.dirname, "../wrangler.toml"), "utf8");

  it.each(["[vars]", "[env.test.vars]", "[env.prod.vars]"])("%s boots compiled embedded config", (header) => {
    const body = table(toml, header);
    expect(body).toContain('EFFECTIVE_CONFIG_AUTHORITY = "compiled"');
    expect(body).toContain('EFFECTIVE_CONFIG_USE_EMBEDDED = "true"');
  });
});
