/** Runtime-backed route wrapper for the Connected Ecosystem surface. */
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  isConnectedEcosystemConfigured,
  resolveConnectedEcosystem,
  type ConnectedEcosystemEvidence,
} from "@/lib/connected-ecosystem-client";
import { ConnectedEcosystem } from "./connected-ecosystem";

function errorMessage(error: unknown): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return "The activated work network could not be read right now.";
}

/**
 * Fetches the Gateway's read-only activation evidence. It supplies no browser
 * fallback or mock graph: an unavailable runtime remains visibly unavailable.
 */
export function ConnectedEcosystemPage() {
  const configured = isConnectedEcosystemConfigured();
  const [evidence, setEvidence] = useState<ConnectedEcosystemEvidence | null>(null);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!configured) {
      setLoading(false);
      setEvidence(null);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      setEvidence(await resolveConnectedEcosystem());
    } catch (nextError) {
      setEvidence(null);
      setError(errorMessage(nextError));
    } finally {
      setLoading(false);
    }
  }, [configured]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <ConnectedEcosystem
      evidence={evidence}
      loading={loading}
      error={error}
      configured={configured}
      onRefresh={configured ? () => void refresh() : undefined}
    />
  );
}

export default ConnectedEcosystemPage;
