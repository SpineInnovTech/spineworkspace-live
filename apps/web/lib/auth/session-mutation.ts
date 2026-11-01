/** One origin-wide queue for writes to the shared app-session cookies. */
export const SESSION_MUTATION_LOCK = "spineworkspace-session-mutation";
export const SESSION_END_CHANNEL = "spineworkspace-session-ended";

/** Restrictive continuity marker only; it contains no identity or credentials. */
export function sessionMutationGeneration(): string | null {
  try {
    return localStorage.getItem(SESSION_END_CHANNEL) ?? "";
  } catch { return null; }
}

export function automaticSessionMutationAvailable(): boolean {
  if (typeof navigator === "undefined" || !navigator.locks?.request) return false;
  try {
    // Probe a separate disposable key. Reading the generation must never write
    // an older value over a newer session change from another tab.
    localStorage.setItem("spineworkspace-session-storage-probe", "1");
    localStorage.removeItem("spineworkspace-session-storage-probe");
    return sessionMutationGeneration() !== null;
  } catch { return false; }
}

export async function withSessionMutation<T>(mutate: () => Promise<T>, options: {
  automatic?: boolean; signal?: AbortSignal; generation?: string;
} = {}): Promise<T> {
  const run = () => {
    if (options.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    if (options.automatic) {
      const current = sessionMutationGeneration();
      if (current === null || current !== options.generation) throw new Error("session_generation_changed");
    } else {
      try { localStorage.setItem(SESSION_END_CHANNEL, `${Date.now()}:${Math.random()}`); }
      catch { /* Explicit sign-in/logout still work when storage is disabled. */ }
    }
    return mutate();
  };
  if (typeof navigator === "undefined" || !navigator.locks?.request) {
    // Explicit entry/logout still work in older browsers, but automatic cookie
    // writes are unsafe when another tab's selection cannot be serialized.
    if (options.automatic) return Promise.reject(new Error("session_coordination_unavailable"));
    return run();
  }
  return await navigator.locks.request(SESSION_MUTATION_LOCK, {
    mode: "exclusive", ...(options.signal ? { signal: options.signal } : {}),
  }, run);
}
