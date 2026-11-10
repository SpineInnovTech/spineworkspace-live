"use client";

import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import { Button, Panel, StatusPill } from "@spineworkspace/design-system";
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
    async () => {
      const response = await fetch(PATH, {
        cache: "no-store",
        headers: { [BOARD_SCOPE_HEADER]: scope },
      });
      if (!response.ok) throw new Error("Your personal connections could not be checked.");
      return response.json();
    },
    { shouldRetryOnError: false, revalidateOnFocus: true }
  );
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
  const lifetime = useRef<AbortController | null>(null);
  const pendingRef = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    lifetime.current = controller;
    setPending(null);
    setNotice(null);
    pendingRef.current = false;
    return () => controller.abort();
  }, [scope]);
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
          signal: controller.signal,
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
      await accounts.mutate();
      if (!controller.signal.aborted && remove)
        setNotice("Spine access was removed. Your provider account remains in Nango.");
    } catch (error) {
      if (!controller.signal.aborted)
        setNotice(error instanceof Error ? error.message : "Connection service is unavailable.");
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
        <p role="status" className="text-sm text-muted-foreground">
          Checking your personal accounts…
        </p>
      ) : null}
      {accounts.error ? (
        <p role="alert" className="text-sm text-destructive">
          Personal account authorization could not be checked. Refresh before relying on its status.
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="text-sm text-muted-foreground">
          {notice}
        </p>
      ) : null}
      {!accounts.error
        ? accounts.data?.accounts.map((account) => (
            <Panel
              key={account.id}
              title={`Your ${account.name} account`}
              description="Personal authorization for this workspace"
            >
              <StatusPill tone={account.state === "authorized" ? "success" : "neutral"}>
                {LABELS[account.state]}
              </StatusPill>
              <p className="my-3 text-sm text-muted-foreground">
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
                    onClick={() => void act(account, true)}
                  >
                    Remove Spine access
                  </Button>
                ) : null}
              </div>
            </Panel>
          ))
        : null}
    </div>
  );
}
