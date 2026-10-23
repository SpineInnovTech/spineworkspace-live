#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { parse } from "yaml";

// Extend the existing environment authority; do not create another registry.
const document = new URL("../config/platform-bindings.yaml", import.meta.url);
export function requireDeploymentEnvironment(input) {
  const policy = parse(readFileSync(document, "utf8")).deployment_policy;
  const environment = policy?.aliases?.[input] ?? input;
  if (!policy?.active_environments?.includes(environment)) {
    throw new Error(`Deployment environment '${input}' is inactive. Use dev or prod; test/UAT/staging/preview Workers are retired.`);
  }
  return environment;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try { console.log(requireDeploymentEnvironment(process.argv[2])); }
  catch (error) { console.error(error.message); process.exitCode = 2; }
}
