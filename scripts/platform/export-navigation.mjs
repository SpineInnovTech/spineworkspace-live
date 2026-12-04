#!/usr/bin/env node
/**
 * Prints the Console's navigation destinations (id, label, route, binding, contract) as JSON.
 *
 * The catalogue is TypeScript with type-only imports, so Node's type stripping can load it directly; this keeps
 * the coverage matrix generated from the same source the sidebar renders, rather than a transcribed copy.
 */
import { CUSTOMER_NAV_GROUPS } from "../../apps/platform/lib/navigation-catalog.ts";

const rows = [];
for (const group of CUSTOMER_NAV_GROUPS) {
  for (const destination of group.destinations) {
    rows.push({
      group: group.label,
      groupId: group.id,
      id: destination.id,
      label: destination.label,
      route: destination.route,
      binding: destination.binding,
      contractName: destination.contractName ?? null,
      roles: destination.roles,
      surface: destination.surface,
      module: destination.module,
    });
  }
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(rows, null, 2));
} else {
  for (const row of rows) console.log(`${row.route}\t${row.label}\t${row.binding}\t${row.contractName ?? ""}`);
}
