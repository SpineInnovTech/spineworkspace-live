/** Preload for disposable browser-fixture processes. A fallback owner URL must not leave the host. */
const originalFetch = globalThis.fetch;
function destination(input) {
  try {
    return new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  } catch {
    throw new Error("Fixture network request has no valid destination");
  }
}
globalThis.fetch = function loopbackFixtureFetch(input, init) {
  const url = destination(input);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) ||
    url.username ||
    url.password
  ) {
    console.error("Fixture fetch blocked", { protocol: url.protocol, hostname: url.hostname });
    return Promise.reject(new Error("Fixture network guard rejected a non-loopback fetch"));
  }
  // Redirects cannot escape the initial check through the native fetch implementation.
  return originalFetch.call(this, input, { ...init, redirect: "error" });
};
