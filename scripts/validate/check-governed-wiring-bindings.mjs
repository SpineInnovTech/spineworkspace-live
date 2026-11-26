#!/usr/bin/env node
/**
 * Validate governed service declarations in each named release environment.
 * This is static configuration evidence; deployed bindings need live readback.
 * Usage: node scripts/validate/check-governed-wiring-bindings.mjs [test|prod]
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { experimental_readRawConfig, unstable_readConfig } from "wrangler";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const LANES = ["test", "prod"];
const EDGES = [
  ["gateway", "GOVERN", "govern"],
  ["gateway", "CONTINUITY", "continuity"],
  ["mcp-pool", "CONTINUITY", "continuity"],
  ["iw-agent-runtime", "CONTINUITY", "continuity"],
  ["gateway", "HERMES", "hermes"],
  ["intelligence", "CAPABILITY_GOVERN", "govern"],
  ["intelligence", "HERMES", "hermes"],
  ["hermes", "PIPELINE", "pipeline"],
  ["hermes", "GOVERN", "govern"],
  ["hermes", "CONNECTOR", "connector"],
  ["govern", "INTEGRATION_MANAGEMENT", "integration-management-mcp"],
];
const SERVICES = [
  ...new Set(EDGES.flatMap(([source, , target]) => [source, target])),
];
const isRecord = (value) =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);
const workerName = (config) =>
  typeof config?.name === "string" && config.name.trim() ? config.name : null;

export function readGovernedWiringConfigs(directory = root) {
  return Object.fromEntries(
    SERVICES.map((service) => {
      const config = resolve(directory, `services/${service}/wrangler.toml`);
      const { rawConfig } = experimental_readRawConfig({ config });
      const environments = { ...rawConfig.env };
      for (const lane of LANES) {
        if (!isRecord(rawConfig.env?.[lane])) continue;
        // Use Wrangler's actual Worker identity, including legacy environment
        // suffixes. Keep raw lane services: they must never inherit from root.
        environments[lane] = {
          ...rawConfig.env[lane],
          name: unstable_readConfig({ config, env: lane }).name,
        };
      }
      return [service, { ...rawConfig, env: environments }];
    }),
  );
}

export function validateGovernedWiringBindings(configs, lane) {
  if (!LANES.includes(lane)) return ["Expected test or prod environment"];
  const errors = [];
  const env = (service) => configs?.[service]?.env?.[lane];
  for (const service of SERVICES) {
    const current = env(service);
    const name = workerName(current);
    const prefix = `${lane} ${service}`;
    if (!isRecord(current)) {
      errors.push(`${prefix}: missing explicit environment`);
    } else if (!name) {
      errors.push(`${prefix}: missing resolved Worker name`);
    } else if (lane === "test" && !name.endsWith("-test")) {
      errors.push(
        `${prefix}: TEST Worker name must end in -test (actual ${name})`,
      );
    } else if (lane === "prod" && name.endsWith("-test")) {
      errors.push(
        `${prefix}: production must not target a TEST Worker (actual ${name})`,
      );
    }
    const otherName = workerName(
      configs?.[service]?.env?.[lane === "test" ? "prod" : "test"],
    );
    if (name && name === otherName)
      errors.push(`${prefix}: TEST and production share Worker ${name}`);
  }
  for (const [source, bindingName, target] of EDGES) {
    const bindings = env(source)?.services;
    const matches = Array.isArray(bindings)
      ? bindings.filter((item) => item?.binding === bindingName)
      : [];
    const expected = workerName(env(target));
    const prefix = `${lane} ${source}.${bindingName}`;
    if (matches.length !== 1) {
      errors.push(
        `${prefix}: expected exactly one service binding to ${expected ?? target}; found ${matches.length}`,
      );
      continue;
    }
    const binding = matches[0];
    if (Object.hasOwn(binding, "environment")) {
      errors.push(
        `${prefix}: environment overrides are not allowed; bind the named Worker directly`,
      );
    }
    if (!expected || binding.service !== expected) {
      errors.push(
        `${prefix}: expected ${expected ?? `${target} environment Worker`}; actual ${String(binding.service ?? "<missing>")}`,
      );
    }
  }
  return errors;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  try {
    const args = process.argv.slice(2);
    if (args.length > 1 || (args.length === 1 && !LANES.includes(args[0]))) {
      throw new Error("Expected no argument (both lanes) or test|prod");
    }
    const configs = readGovernedWiringConfigs();
    const errors = (args.length ? args : LANES).flatMap((lane) =>
      validateGovernedWiringBindings(configs, lane),
    );
    if (errors.length) {
      errors.forEach((error) =>
        console.error(`FAIL governed wiring: ${error}`),
      );
      process.exitCode = 1;
    } else {
      console.log(
        `Governed wiring declarations: OK (${args[0] ?? "test, prod"}); live deployment remains unverified`,
      );
    }
  } catch (error) {
    console.error(`FAIL governed wiring: ${error.message}`);
    process.exitCode = 1;
  }
}
