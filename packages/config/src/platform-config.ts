import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { parse as parseYaml } from "yaml";

import {
  bindingsToDeploymentEnvVars,
  loadPlatformBindingsDocument,
  resolvePlatformBindings,
} from "./platform-bindings.ts";

export type PlatformConfigDocument = Record<string, unknown>;

export type ResolvePlatformConfigurationInput = {
  /** e.g. test, dev, prod — loads config/environments/<name>.yaml */
  spineEnv?: string;
  /** Explicit environment file, e.g. config/environments/test.yaml */
  spineConfigPath?: string;
  deployment?: string;
  service?: string;
  /** Merged last (runtime-safe overrides) */
  runtimeOverrides?: PlatformConfigDocument;
  /** Repo root containing config/ — auto-detected when omitted */
  configRoot?: string;
};

export type ResolvedPlatformConfiguration = {
  effective: PlatformConfigDocument;
  layers: string[];
  bootstrap: { spineEnv?: string; spineConfigPath?: string; deployment?: string; service?: string };
};

function resolvePackageConfigRoot(): string | null {
  try {
    const url = import.meta.url;
    if (!url) return null;
    const fromPackage = resolve(dirname(fileURLToPath(url)), "../../..");
    if (existsSync(join(fromPackage, "config", "base.yaml"))) {
      return fromPackage;
    }
  } catch {
    // Workers bundle may not expose import.meta.url at module init — skip package-relative fallback.
  }
  return null;
}

export function findPlatformConfigRoot(startDir = process.cwd()): string {
  let dir = resolve(startDir);
  for (let i = 0; i < 12; i += 1) {
    if (existsSync(join(dir, "config", "base.yaml"))) {
      return dir;
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  const fromPackage = resolvePackageConfigRoot();
  if (fromPackage) {
    return fromPackage;
  }
  throw new Error(
    "Platform config root not found (expected config/base.yaml). Set configRoot or run from repo root."
  );
}

function loadYamlFile(path: string): PlatformConfigDocument {
  const raw = readFileSync(path, "utf8");
  const doc = parseYaml(raw);
  if (doc === null || typeof doc !== "object" || Array.isArray(doc)) {
    throw new Error(`Expected YAML mapping at ${path}`);
  }
  return doc as PlatformConfigDocument;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Later keys override earlier; arrays replace (no concat). */
export function deepMerge(
  base: PlatformConfigDocument,
  overlay: PlatformConfigDocument
): PlatformConfigDocument {
  const out: PlatformConfigDocument = { ...base };
  for (const [key, value] of Object.entries(overlay)) {
    const existing = out[key];
    if (isPlainObject(existing) && isPlainObject(value)) {
      out[key] = deepMerge(existing, value);
    } else {
      out[key] = value;
    }
  }
  return out;
}

type TemplateContext = {
  env: { name?: string; deploy?: string; lane?: string };
  domain: { root?: string; protocol?: string };
};

/** Interpolate ${env.deploy}, ${domain.root}, ${domain.protocol} in host templates. */
export function renderHostTemplate(template: string, ctx: TemplateContext): string {
  const deploy = ctx.env.deploy ?? "";
  const root = ctx.domain.root ?? "spineworkspace.com";
  const protocol = ctx.domain.protocol ?? "https";

  let host = template
    .replaceAll("${domain.root}", root)
    .replaceAll("${domain.protocol}", protocol)
    .replaceAll("${env.name}", ctx.env.name ?? "");

  if (deploy === "") {
    host = host.replaceAll("${env.deploy}.", "").replaceAll(".${env.deploy}", "").replaceAll("${env.deploy}", "");
  } else {
    host = host.replaceAll("${env.deploy}", deploy);
  }

  // Collapse accidental double dots from empty deploy removal
  return host.replace(/\.\.+/g, ".").replace(/^\./, "").replace(/\.$/, "");
}

export function serviceUrl(protocol: string, host: string): string {
  const normalized = protocol.endsWith(":") ? protocol.slice(0, -1) : protocol;
  return `${normalized}://${host}`;
}

/** Materialize `services.*.url` and gateway `service.routes` auth hosts from templates. */
export function materializeServiceHostsOnly(config: PlatformConfigDocument): PlatformConfigDocument {
  return materializeServiceHosts(config);
}

function materializeServiceHosts(config: PlatformConfigDocument): PlatformConfigDocument {
  const env = (config.env as TemplateContext["env"]) ?? {};
  const domain = (config.domain as TemplateContext["domain"]) ?? {};
  const ctx: TemplateContext = { env, domain };
  const protocol = domain.protocol ?? "https";

  const services = config.services;
  if (!isPlainObject(services)) {
    return config;
  }

  const nextServices: Record<string, unknown> = { ...services };
  for (const [key, entry] of Object.entries(services)) {
    if (!isPlainObject(entry)) continue;
    const hostTemplate = entry.hostTemplate;
    if (typeof hostTemplate !== "string") continue;
    const host = renderHostTemplate(hostTemplate, ctx);
    nextServices[key] = {
      ...entry,
      host,
      url: serviceUrl(protocol, host),
    };
  }

  const serviceBlock = config.service;
  if (isPlainObject(serviceBlock)) {
    const routes = serviceBlock.routes;
    if (isPlainObject(routes)) {
      const nextRoutes: Record<string, unknown> = { ...routes };
      for (const [routeKey, routeVal] of Object.entries(routes)) {
        if (typeof routeVal === "string" && routeVal.includes("${")) {
          nextRoutes[routeKey] = renderHostTemplate(routeVal, ctx);
          if (routeKey.endsWith("HostTemplate")) {
            const hostKey = routeKey.replace(/Template$/, "");
            const host = nextRoutes[routeKey] as string;
            nextRoutes[hostKey] = host;
            nextRoutes[`${hostKey}Url`] = serviceUrl(protocol, host);
          }
        }
      }
      config = { ...config, service: { ...serviceBlock, routes: nextRoutes } };
    }
  }

  return { ...config, services: nextServices };
}

export function resolveEnvironmentFile(
  configRoot: string,
  input: Pick<ResolvePlatformConfigurationInput, "spineEnv" | "spineConfigPath">
): { path: string; spineEnv: string } {
  if (input.spineConfigPath) {
    const path = resolve(configRoot, input.spineConfigPath);
    if (!existsSync(path)) {
      throw new Error(`SPINE_CONFIG file not found: ${path}`);
    }
    const name = input.spineEnv ?? path.split("/").pop()?.replace(/\.yaml$/, "") ?? "custom";
    return { path, spineEnv: name };
  }

  const spineEnv = input.spineEnv ?? process.env.SPINE_ENV;
  if (!spineEnv) {
    throw new Error("Bootstrap requires SPINE_ENV or spineEnv / SPINE_CONFIG / spineConfigPath");
  }

  const path = join(configRoot, "config", "environments", `${spineEnv}.yaml`);
  if (!existsSync(path)) {
    throw new Error(`Unknown SPINE_ENV "${spineEnv}" — missing ${path}`);
  }
  return { path, spineEnv };
}

export function resolvePlatformConfiguration(
  input: ResolvePlatformConfigurationInput = {}
): ResolvedPlatformConfiguration {
  const configRoot = input.configRoot ?? findPlatformConfigRoot();
  const layers: string[] = [];

  const basePath = join(configRoot, "config", "base.yaml");
  let effective = loadYamlFile(basePath);
  layers.push("config/base.yaml");

  const { path: envPath, spineEnv } = resolveEnvironmentFile(configRoot, input);
  effective = deepMerge(effective, loadYamlFile(envPath));
  layers.push(envPath.startsWith(configRoot) ? envPath.slice(configRoot.length + 1) : envPath);

  if (input.deployment) {
    const deploymentPath = join(configRoot, "config", "deployments", `${input.deployment}.yaml`);
    if (!existsSync(deploymentPath)) {
      throw new Error(`Unknown deployment "${input.deployment}" — missing ${deploymentPath}`);
    }
    effective = deepMerge(effective, loadYamlFile(deploymentPath));
    layers.push(`config/deployments/${input.deployment}.yaml`);
  }

  if (input.service) {
    const servicePath = join(configRoot, "config", "services", `${input.service}.yaml`);
    if (!existsSync(servicePath)) {
      throw new Error(`Unknown service "${input.service}" — missing ${servicePath}`);
    }
    effective = deepMerge(effective, loadYamlFile(servicePath));
    layers.push(`config/services/${input.service}.yaml`);
  }

  if (input.runtimeOverrides) {
    effective = deepMerge(effective, input.runtimeOverrides);
    layers.push("runtimeOverrides");
  }

  effective = materializeServiceHosts(effective);

  const gatewayPath = join(configRoot, "config", "services", "gateway.yaml");
  if (existsSync(gatewayPath)) {
    effective = deepMerge(effective, loadYamlFile(gatewayPath));
    effective = materializeServiceHosts(effective);
  }

  const bindingsDoc = loadPlatformBindingsDocument(configRoot);
  const ruleRoot = deepMerge(effective, { url_literals: bindingsDoc.url_literals ?? {} });
  const bindings = resolvePlatformBindings(configRoot, ruleRoot, spineEnv);

  effective = {
    ...effective,
    bindings: {
      environmentPicker: bindings.environmentPicker,
      flags: bindings.flags,
      resolved: bindings.resolved,
      publicSites: bindings.publicSites,
      activeSpineEnv: spineEnv,
      pickerEntry: bindings.pickerForEnv,
    },
  };

  return {
    effective,
    layers: [...layers, "config/platform-bindings.yaml", "config/public-sites.yaml"],
    bootstrap: {
      spineEnv,
      spineConfigPath: input.spineConfigPath,
      deployment: input.deployment,
      service: input.service,
    },
  };
}

/** Map effective config to common Worker / Next deployment vars (generated artifact shape). */
export function toDeploymentEnvVars(
  resolved: ResolvedPlatformConfiguration
): Record<string, string> {
  const { effective } = resolved;
  const bindingsSlice = effective.bindings as
    | {
        resolved: Record<string, string>;
        publicSites: { activeEnv: string };
        environmentPicker: unknown[];
      }
    | undefined;

  const services = effective.services as Record<string, { url?: string }> | undefined;
  const gatewayUrl = bindingsSlice?.resolved?.gateway_url ?? services?.gateway?.url;
  const descopeProjectId = (effective.identity as { descope?: { projectId?: string } })?.descope
    ?.projectId;

  const vars: Record<string, string> = {};

  if (bindingsSlice?.resolved) {
    const doc = loadPlatformBindingsDocument(findPlatformConfigRoot());
    Object.assign(
      vars,
      bindingsToDeploymentEnvVars(
        {
          environmentPicker: (bindingsSlice.environmentPicker ?? []) as import("./platform-bindings.ts").EnvironmentPickerEntry[],
          flags: (bindingsSlice as { flags?: Record<string, boolean> }).flags ?? {},
          resolved: bindingsSlice.resolved,
          publicSites: bindingsSlice.publicSites as import("./public-sites-bridge.ts").PublicSitesBindings,
        },
        doc.deployment_env_map,
      ),
    );
  } else if (gatewayUrl) {
    vars.GATEWAY_URL = gatewayUrl;
    vars.IW_GATEWAY_URL = gatewayUrl;
    vars.NEXT_PUBLIC_GATEWAY_URL = gatewayUrl;
    vars.PLATFORM_API_BASE_URL = gatewayUrl;
  }

  if (descopeProjectId) {
    vars.DESCOPE_PROJECT_ID = descopeProjectId;
    vars.NEXT_PUBLIC_DESCOPE_PROJECT_ID = descopeProjectId;
  }
  const envName = (effective.env as { name?: string })?.name;
  if (envName) {
    vars.SPINE_ENV = resolved.bootstrap.spineEnv ?? envName;
    vars.ENVIRONMENT = envName;
  }
  return vars;
}
