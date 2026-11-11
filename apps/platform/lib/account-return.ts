const roots = new Set([
  "overview",
  "integrate",
  "configure",
  "context",
  "capabilities",
  "govern",
  "executions",
  "audit",
  "intelligence",
  "knowledge",
  "developers",
  "admin",
  "pipelines",
  "runtime",
  "control",
  "my-work",
  "workspace",
]);
/** Page destination only; query parameters never provide consent or identity authority. */
export function safeAccountReturnPath(value: string | null): string | null {
  if (
    !value ||
    value.length > 2048 ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    [...value].some((char) => char.charCodeAt(0) <= 32 || char.charCodeAt(0) === 127)
  )
    return null;
  try {
    const url = new URL(value, "https://console.invalid");
    if (
      url.origin !== "https://console.invalid" ||
      !/^\/[A-Za-z0-9_/-]*$/.test(url.pathname) ||
      !roots.has(url.pathname.split("/")[1]) ||
      url.pathname !== value.split(/[?#]/)[0] ||
      /(?:^|[&#])(?:token|access_token|session_token|credential|code)=/i.test(url.hash) ||
      [...url.searchParams.keys()].some((key) =>
        /^(token|access_token|session_token|credential|code)$/i.test(key)
      )
    )
      return null;
    return value;
  } catch {
    return null;
  }
}
