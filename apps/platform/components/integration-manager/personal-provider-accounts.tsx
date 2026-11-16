"use client";

import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import { Button, Panel, StatusPill } from "@spineworkspace/design-system/primitives";
import { BOARD_SCOPE_HEADER } from "@/lib/board-scope";

const PATH = "/api/v1/integration-manager/providers";
export interface PersonalProviderAccount {
  id: string;
  providerId: string;
  name: string;
  version: number;
  enabled: boolean;
  updatedAt: string;
  state:
    | "authorized"
    | "not_connected"
    | "reauthorization_required"
    | "disabled"
    | "unavailable"
    | "configuration_required";
  connectionScope: "personal";
  authorizationOnly: true;
}
const LABELS: Record<PersonalProviderAccount["state"], string> = {
  authorized: "Provider authorization confirmed",
  not_connected: "Sign-in not confirmed",
  reauthorization_required: "Sign in again",
  disabled: "Spine access removed",
  unavailable: "Authorization could not be checked",
  configuration_required: "Connection setup changed",
};
export function usePersonalProviderAccounts(scope: string, enabled: boolean) {
  return useSWR<{ accounts: PersonalProviderAccount[] }>(
    enabled ? ["personal-provider-accounts", scope] : null,
    () => readPersonalProviderAccounts(scope),
    { shouldRetryOnError: false, revalidateOnFocus: true }
  );
}

export async function readPersonalProviderAccounts(scope: string): Promise<{ accounts: PersonalProviderAccount[] }> {
  const response = await fetch(PATH, {
    cache: "no-store",
    signal: AbortSignal.timeout(35_000),
    headers: { [BOARD_SCOPE_HEADER]: scope },
  });
  if (!response.ok) throw new Error("Your personal connections could not be checked.");
  return response.json();
}

export function PersonalProviderAccounts({
  scope,
  canConnect,
  onSelect,
}: {
  scope: string;
  canConnect: boolean;
  onSelect(provider: string): void;
}) {
  const accounts = usePersonalProviderAccounts(scope, canConnect);
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [removal, setRemoval] = useState<PersonalProviderAccount | null>(null);
  const [readbackUnavailable, setReadbackUnavailable] = useState(false);
  const lifetime = useRef<AbortController | null>(null);
  const pendingRef = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    lifetime.current = controller;
    setPending(null);
    setNotice(null);
    setRemoval(null);
    setReadbackUnavailable(false);
    pendingRef.current = false;
    return () => controller.abort();
  }, [scope]);
  async function refreshAccess() {
    const controller = lifetime.current;
    if (!controller || controller.signal.aborted || pendingRef.current) return;
    pendingRef.current = true;
    setPending("refresh");
    try {
      const current = await readPersonalProviderAccounts(scope);
      if (controller.signal.aborted) return;
      await accounts.mutate(current, { revalidate: false });
      if (controller.signal.aborted) return;
      setReadbackUnavailable(false);
      setRemoval(null);
      setNotice("Current connection access refreshed. Review its status before continuing.");
    } catch {
      if (!controller.signal.aborted) setNotice("Connection access could not be checked. Sign in again if your session has expired.");
    } finally {
      if (!controller.signal.aborted) { pendingRef.current = false; setPending(null); }
    }
  }
  async function act(account: PersonalProviderAccount, remove: boolean) {
    const controller = lifetime.current;
    if (!controller || controller.signal.aborted || pendingRef.current) return;
    pendingRef.current = true;
    setPending(account.id);
    setNotice(null);
    try {
      const response = await fetch(
        `${PATH}/${encodeURIComponent(account.providerId)}/${remove ? "disable" : "status"}`,
        {
          method: remove ? "POST" : "GET",
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(35_000)]),
          headers: { "content-type": "application/json", [BOARD_SCOPE_HEADER]: scope },
          ...(remove ? { body: JSON.stringify({ version: account.version }) } : {}),
        }
      );
      if (!response.ok)
        throw new Error(
          response.status === 409
            ? "Connection settings changed. Refresh before continuing."
            : "Your connection could not be checked."
        );
      const current = await readPersonalProviderAccounts(scope);
      if (controller.signal.aborted) return;
      await accounts.mutate(current, { revalidate: false });
      setReadbackUnavailable(false);
      if (remove) {
        const saved = current.accounts.find((item) => item.id === account.id && item.providerId === account.providerId);
        if (!saved || saved.enabled || saved.state !== "disabled" || saved.version <= account.version)
          throw new Error("Removal has not been independently confirmed. Check authorization before trying again.");
        setRemoval(null);
        setNotice("Spine access was removed and independently confirmed. Your provider account remains in Nango.");
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        await accounts.mutate(undefined, { revalidate: false });
        if (controller.signal.aborted) return;
        setReadbackUnavailable(true);
        setNotice(error instanceof Error ? error.message : "Connection service is unavailable.");
      }
    } finally {
      if (!controller.signal.aborted) {
        pendingRef.current = false;
        setPending(null);
      }
    }
  }
  if (!canConnect) return null;
  return (
    <div className="space-y-3" aria-label="Your personal provider accounts">
      {accounts.isLoading ? (
        <p role="status" className="text-sm leading-6 text-muted-foreground">
          Checking your personal accounts…
        </p>
      ) : null}
      {accounts.error ? (
        <p role="alert" className="text-sm leading-6 text-destructive">
          Personal account authorization could not be checked. Refresh before relying on its status.
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="text-sm leading-6 text-muted-foreground">
          {notice}
        </p>
      ) : null}
      {readbackUnavailable ? <Button variant="outline" disabled={Boolean(pending)} onClick={() => void refreshAccess()}>Recheck connection access</Button> : null}
      {!accounts.error && !readbackUnavailable
        ? accounts.data?.accounts.map((account) => (
            <Panel
              key={account.id}
              title={`Your ${account.name} account`}
              description="Personal authorization for this workspace"
            >
              <StatusPill tone={account.state === "authorized" ? "success" : "neutral"}>
                {LABELS[account.state]}
              </StatusPill>
              <p className="my-3 text-sm leading-6 text-muted-foreground">
                Authorization is checked with the provider broker. Data imports, approved actions
                and records in Spine require separate verification.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  disabled={Boolean(pending)}
                  onClick={() => void act(account, false)}
                >
                  Check authorization
                </Button>
                <Button variant="outline" onClick={() => onSelect(account.providerId)}>
                  Review {account.name}
                </Button>
                {account.enabled ? (
                  <Button
                    variant="outline"
                    disabled={Boolean(pending)}
                    onClick={() => setRemoval(account)}
                  >
                    Remove Spine access
                  </Button>
                ) : null}
              </div>
              {removal?.id === account.id ? (
                <div className="mt-3 space-y-2 rounded-md border border-border bg-muted p-3 text-sm leading-6">
                  <p>Remove Spine access for {account.name} in this workspace? Future operations through this connection will be blocked. Previously imported data and your provider account remain.</p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="destructive" disabled={Boolean(pending)} onClick={() => void act(removal, true)}>Confirm removal</Button>
                    <Button variant="outline" disabled={Boolean(pending)} onClick={() => setRemoval(null)}>Cancel removal</Button>
                  </div>
                </div>
              ) : null}
            </Panel>
          ))
        : null}
    </div>
  );
}
