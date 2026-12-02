#!/usr/bin/env node
/**
 * Writes the page file for every proposed management destination that does not have one yet.
 *
 * Each page renders the Console's unbound state with its contract named — no value, no control. Running it again
 * is a no-op for pages that already exist; delete a page and re-run to restore it.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROPOSED_MANAGEMENT_DESTINATIONS } from "../../apps/platform/lib/navigation-catalog.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const APP = path.join(ROOT, "apps/platform/app/(shell)");

const template = (label, route) => `import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "${label} — SpineWorkspace Platform",
};

/**
 * ${label}: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage route="${route}" linkCurrent>
      <ModuleUnbound route="${route}" />
    </ConsolePage>
  );
}
`;

let written = 0;
for (const destination of Object.values(PROPOSED_MANAGEMENT_DESTINATIONS).flat()) {
  const dir = path.join(APP, destination.route.replace(/^\//, ""));
  const file = path.join(dir, "page.tsx");
  if (existsSync(file)) continue;
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, template(destination.label, destination.route));
  written += 1;
}
console.log(`scaffolded ${written} page(s)`);
