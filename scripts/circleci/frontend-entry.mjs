/** Decide whether a public frontend document is the requested entry. */
export function publicEntryFailure(requestedUrl, status, finalUrl) {
  const requestedOrigin = new URL(requestedUrl).origin;
  let finalOrigin = null;
  if (finalUrl) {
    try {
      finalOrigin = new URL(finalUrl).origin;
    } catch {
      finalOrigin = null;
    }
  }
  if (status === 200 && finalOrigin === requestedOrigin) return null;
  const observed = finalUrl ?? "none";
  const code = status ?? "none";
  return `Unexpected frontend response or environment redirect (${requestedUrl} -> ${observed} HTTP ${code})`;
}
