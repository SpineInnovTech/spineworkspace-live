// Compatibility for the managed environment's existing secret name. The value
// stays in the child process environment and never becomes a command argument.
export function resolveInfisicalToken(env) {
  return env[resolveInfisicalTokenSource(env)] || "";
}

export function resolveInfisicalTokenSource(env) {
  return ["INFISICAL_TOKEN", "INFISICAL_API_TOKEN", "INFISICAL_API_TOEKN"].find(name => env[name]);
}

export function buildInfisicalEnvironment(env, authMethod, allowedTools) {
  // Retain the managed proxy and CA configuration without forwarding unrelated
  // deployment credentials to the MCP child process.
  const runtimeKeys = new Set([
    "PATH", "HOME", "USER", "LOGNAME", "SHELL", "TMPDIR", "TMP", "TEMP", "SystemRoot",
    "NODE_PATH", "NODE_OPTIONS", "NODE_EXTRA_CA_CERTS", "NODE_USE_ENV_PROXY",
    "SSL_CERT_FILE", "SSL_CERT_DIR", "CODEX_PROXY_CERT",
    "CODEX_EXEC_SERVER_PROXY_PRIVATE_IPS_VIA_UPSTREAM",
  ]);
  const child = Object.fromEntries(Object.entries(env).filter(([name, value]) =>
    value !== undefined && (runtimeKeys.has(name) || /^(?:https?|all|no)_proxy$/i.test(name))));
  child.INFISICAL_AUTH_METHOD = authMethod;
  child.INFISICAL_ENABLED_TOOLS = allowedTools.join(",");
  child.INFISICAL_MASK_SECRET_VALUES = "true";
  if (env.INFISICAL_HOST_URL) child.INFISICAL_HOST_URL = env.INFISICAL_HOST_URL;
  if (authMethod === "access-token") {
    const token = resolveInfisicalToken(env);
    if (token) child.INFISICAL_TOKEN = token;
  } else {
    for (const name of ["INFISICAL_UNIVERSAL_AUTH_CLIENT_ID", "INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET"]) {
      if (env[name]) child[name] = env[name];
    }
  }
  return child;
}

/** Return only a bounded diagnostic; never forward an API body or credential. */
export function classifyInfisicalFailure(error) {
  const message = (typeof error === "string" ? error : String(error?.message || ""))
    .replace(/https?:\/\/[^\s\]]+/g, "[url]");
  if (/certificate|TLS|CERT_HAS_EXPIRED/i.test(message)) return "transport_failed";
  if (/JWTExpired|\b(?:jwt|token|credential|session)\s+(?:has\s+)?expired\b|\bexpired\s+(?:access\s+)?(?:token|credential|session)\b/i.test(message)) return "credential_expired";
  if (/\b401\b|unauthorized|invalid token/i.test(message)) return "authentication_rejected";
  if (/\b403\b|forbidden|permission/i.test(message)) return "access_denied";
  if (/\b404\b|not found/i.test(message)) return "resource_not_found";
  if (/timeout|fetch failed|ECONN/i.test(message)) return "transport_failed";
  return "vault_access_failed";
}
