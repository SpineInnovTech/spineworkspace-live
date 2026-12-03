#!/usr/bin/env node
/**
 * Screen verification harness.
 *
 * Fetches every built screen from a running console and asserts that it rendered the structure it claims — panel keys,
 * headings, state chips and at least one figure sourced from a committed inventory. Auth is deliberately out of scope:
 * these screens render session-free while the screens are being finished, so verification needs no login.
 *
 *   node scripts/verify/screens.mjs http://127.0.0.1:3016
 *
 * Exits non-zero if any screen is missing a marker, so it can gate a release step later without pretending to test
 * behaviour it does not test: this proves the server rendered the screen, nothing about authorization.
 */

const base = (process.argv[2] ?? "http://127.0.0.1:3016").replace(/\/$/, "");

/** One entry per wired screen. `markers` are literal strings the rendered HTML must contain. */
const SCREENS = [
  {
    route: "/control-plane",
    name: "Control plane overview",
    markers: [
      "Control plane overview",
      "availability_ladder",
      "capability_surface",
      "host_reach",
      "mcp_transport",
      "contracts_not_built",
      "not measured",
    ],
  },
  {
    route: "/spine-fabric",
    name: "Spine Fabric store",
    markers: ["Spine Fabric store", "store_estate", "store_surfaces", "context_capabilities", "unmeasured_store", "not measured"],
  },
  {
    route: "/integrate/inventory",
    name: "Integration inventory",
    markers: [
      "Integration inventory",
      "connector_catalog",
      "catalog_categories",
      "mcp_servers",
      "ai_hosts",
      "host_adapters",
      "not_connected",
    ],
  },
];

const results = [];

for (const screen of SCREENS) {
  const url = `${base}${screen.route}`;
  let status = 0;
  let html = "";
  try {
    const response = await fetch(url, { redirect: "manual" });
    status = response.status;
    html = await response.text();
  } catch (error) {
    results.push({ ...screen, status: "ERR", bytes: 0, missing: ["request failed"], error: String(error) });
    continue;
  }

  const missing = screen.markers.filter((marker) => !html.includes(marker));
  results.push({ ...screen, status, bytes: html.length, missing });
}

let failed = 0;
for (const result of results) {
  const ok = result.status === 200 && result.missing.length === 0;
  if (!ok) failed += 1;
  const mark = ok ? "PASS" : "FAIL";
  console.log(
    `${mark}  ${result.route.padEnd(24)} ${String(result.status).padEnd(4)} ${String(result.bytes).padStart(7)} bytes` +
      (result.missing.length ? `  missing: ${result.missing.join(", ")}` : "")
  );
}

console.log(`\n${results.length - failed}/${results.length} screens verified against ${base}`);
process.exit(failed === 0 ? 0 : 1);
