/**
 * Edge/client-safe URL binding reader — no YAML/fs. Use from marketing/platform
 * runtime-url-bindings modules only.
 *
 * When SPINE_URL_BINDINGS_STRICT=1, missing env vars throw instead of using
 * bootstrap fallbacks (production deploy contract).
 */

function isStrictCompiledBindings(): boolean {
  const flag = process.env.SPINE_URL_BINDINGS_STRICT;
  return flag === "1" || flag === "true";
}

export function compiledUrlBinding(name: string, fallback: string): string {
  const raw = process.env[name];
  const value = typeof raw === "string" ? raw.trim() : "";
  if (value.length > 0) {
    return value;
  }
  if (isStrictCompiledBindings()) {
    throw new Error(
      `Missing required compiled URL binding "${name}" while SPINE_URL_BINDINGS_STRICT is enabled`,
    );
  }
  return fallback;
}
