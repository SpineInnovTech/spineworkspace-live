import { CANONICAL_SOLUTION_ENTRIES, resolveSolutionEntry } from "../../packages/workbench-config/src/solution-entry-contract.ts";

export function solutionDoors(config) {
  const doors = config.routes.filter(route => route.custom_domain
    && !["spineworkspace.com", "www.spineworkspace.com"].includes(route.pattern));
  const additional = new Set(["product", "operations", "ops", "personal"]);
  const canonical = CANONICAL_SOLUTION_ENTRIES.filter(entry => !additional.has(entry.publicSolutionSlug));
  if (canonical.length !== 13 || canonical.some(entry => !doors.some(route =>
    route.pattern === `${entry.publicSolutionSlug}.spineworkspace.com`)))
    throw new Error("Marketing release does not cover all 13 canonical domains");
  return doors.map(({ pattern }) => {
    if (!/^[a-z0-9-]+\.spineworkspace\.com$/.test(pattern)) throw new Error("Unexpected solution origin");
    const host = pattern.split(".")[0];
    const entry = resolveSolutionEntry(host);
    if (!entry) throw new Error(`Unmapped solution door: ${host}`);
    return { pattern, host, entry };
  });
}
export function assertDomainAuth(href, app, action, host, entry) {
  const destination = new URL(href);
  const expectedNext = host === "founderops" ? "/workspace/work/founderops/company-overview"
    : entry.publicSolutionSlug === "personal" ? `/workspace/personal/${entry.defaultView}`
    : `/workspace/work/${entry.operationalProjection}/${entry.defaultView}`;
  if (destination.origin !== app || destination.pathname !== `/${action}`
    || destination.searchParams.get("entry_domain") !== host
    || destination.searchParams.get("next") !== expectedNext)
    throw new Error(`Solution ${host} lost its authentication context`);
}
