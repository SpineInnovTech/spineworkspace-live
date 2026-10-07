export type UrlRuleCondition = {
  env?: string | string[];
  [flag: string]: string | string[] | boolean | undefined;
};

export type UrlRuleStep =
  | { if: UrlRuleCondition; then?: string; then_ref?: string }
  | { else?: string; else_ref?: string };

export type UrlRulesMap = Record<string, UrlRuleStep[]>;

export type FlagSpec = {
  default?: boolean;
  from_env?: Record<string, string[]>;
};

function envMatches(conditionEnv: string | string[] | undefined, activeEnv: string): boolean {
  if (conditionEnv === undefined) return true;
  const list = Array.isArray(conditionEnv) ? conditionEnv : [conditionEnv];
  return list.includes(activeEnv);
}

function truthyEnvValue(raw: string | undefined, allowed: string[]): boolean {
  if (raw === undefined || raw === "") return false;
  const normalized = raw.trim().toLowerCase();
  return allowed.map((v) => v.toLowerCase()).includes(normalized);
}

export function resolveFlags(
  specs: Record<string, FlagSpec> | undefined,
  env: NodeJS.ProcessEnv = process.env,
): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  if (!specs) return out;
  for (const [name, spec] of Object.entries(specs)) {
    let value = spec.default ?? false;
    if (spec.from_env) {
      for (const [varName, allowed] of Object.entries(spec.from_env)) {
        if (truthyEnvValue(env[varName], allowed)) {
          value = true;
          break;
        }
      }
    }
    out[name] = value;
  }
  return out;
}

export function getByPath(root: unknown, dotted: string, activeEnv: string): string {
  const segments = dotted.split(".").map((seg) => (seg === "${env}" ? activeEnv : seg));
  let cur: unknown = root;
  for (const seg of segments) {
    if (cur === null || cur === undefined || typeof cur !== "object") {
      throw new Error(`url_rules ref: cannot resolve "${dotted}" at "${seg}"`);
    }
    cur = (cur as Record<string, unknown>)[seg];
  }
  if (typeof cur !== "string") {
    throw new Error(`url_rules ref: "${dotted}" is not a string URL`);
  }
  return cur;
}

function conditionMatches(
  condition: UrlRuleCondition,
  activeEnv: string,
  flags: Record<string, boolean>,
): boolean {
  if (!envMatches(condition.env, activeEnv)) return false;
  for (const [key, expected] of Object.entries(condition)) {
    if (key === "env") continue;
    if (typeof expected === "boolean") {
      if (flags[key] !== expected) return false;
      continue;
    }
    // Unknown non-boolean condition keys are ignored (forward-compatible).
  }
  return true;
}

function resolveStepValue(step: UrlRuleStep, root: unknown, activeEnv: string): string | null {
  if ("then" in step && step.then) return step.then;
  if ("then_ref" in step && step.then_ref) {
    return getByPath(root, step.then_ref.replaceAll("${env}", activeEnv), activeEnv);
  }
  if ("else" in step && step.else) return step.else;
  if ("else_ref" in step && step.else_ref) {
    return getByPath(root, step.else_ref.replaceAll("${env}", activeEnv), activeEnv);
  }
  return null;
}

export function resolveUrlRule(
  ruleName: string,
  rules: UrlRulesMap | undefined,
  root: unknown,
  activeEnv: string,
  flags: Record<string, boolean>,
  configLabel = "url_rules",
): string {
  const steps = rules?.[ruleName];
  if (!steps?.length) {
    throw new Error(`${configLabel}: missing ${ruleName}`);
  }

  for (const step of steps) {
    if ("if" in step) {
      if (conditionMatches(step.if, activeEnv, flags)) {
        const value = resolveStepValue(step, root, activeEnv);
        if (value) return value;
      }
      continue;
    }
    const fallback = resolveStepValue(step, root, activeEnv);
    if (fallback) return fallback;
  }

  throw new Error(`${configLabel}: ${ruleName} did not match any branch`);
}

export function resolveAllUrlRules(
  rules: UrlRulesMap | undefined,
  root: unknown,
  activeEnv: string,
  flags: Record<string, boolean>,
  configLabel = "url_rules",
): Record<string, string> {
  if (!rules) return {};
  const out: Record<string, string> = {};
  for (const name of Object.keys(rules)) {
    out[name] = resolveUrlRule(name, rules, root, activeEnv, flags, configLabel);
  }
  return out;
}
