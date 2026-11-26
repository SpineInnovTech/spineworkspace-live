import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "apps/web");
const src = readFileSync(
  join(root, "lib/projection-registry/adapter-contract.ts"),
  "utf8"
);
const ids = [...src.matchAll(/"([a-z0-9-]+\.[a-z0-9-]+)"/g)].map((m) => m[1]);
const missing = [];
for (const id of ids) {
  const dot = id.indexOf(".");
  const pkg = id.slice(0, dot);
  const view = id.slice(dot + 1);
  const rel = `components/domain-views/${pkg}/${view}-adapter.tsx`;
  if (!existsSync(join(root, rel))) missing.push({ id, rel });
}
console.log("total", ids.length, "missing", missing.length);
missing.forEach((m) => console.log(m.id, "->", m.rel));
