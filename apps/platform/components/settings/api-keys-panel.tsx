"use client";

import { useState } from "react";
import { Check, Copy, KeyRound, Loader2, Plus, Trash2 } from "lucide-react";

import { createKey, revokeKey, useApiKeys } from "@/lib/api-client";

export function ApiKeysPanel() {
  const { data, isLoading, error: loadError } = useApiKeys();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [selectedScopes, setSelectedScopes] = useState<string[]>(["gateway:read"]);
  const [pending, setPending] = useState(false);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const keys = data?.keys ?? [];
  const scopes = data?.availableScopes ?? [];
  const activeKeys = keys.filter((key) => !key.revokedAt);

  function toggleScope(scope: string) {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  }

  async function handleCreate() {
    if (!name.trim() || pending) return;
    setPending(true);
    setError(null);
    try {
      const result = await createKey({ name: name.trim(), scopes: selectedScopes });
      setNewKey(result.plaintext);
      setName("");
      setCreating(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create key");
    } finally {
      setPending(false);
    }
  }

  async function handleCopy() {
    if (!newKey) return;
    await navigator.clipboard.writeText(newKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleRevoke(keyId: string) {
    setError(null);
    try {
      await revokeKey(keyId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to revoke key");
    }
  }

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <KeyRound className="size-4 text-muted-foreground" aria-hidden />
          <h2 className="text-sm font-medium">API keys</h2>
        </div>
        <button
          type="button"
          onClick={() => setCreating((prev) => !prev)}
          className="flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium hover:bg-muted"
        >
          <Plus className="size-3.5" aria-hidden />
          New key
        </button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Credentials for the gateway, Omni Router, and MCP server. Keys are shown once and stored as
        hashes.
      </p>

      {newKey && (
        <div className="mt-3 rounded-md border border-primary/40 bg-primary/5 p-3">
          <p className="text-xs font-medium">Copy this key now — it will not be shown again.</p>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 overflow-x-auto rounded bg-background px-2 py-1.5 font-mono text-xs">
              {newKey}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy API key"
              className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background hover:bg-muted"
            >
              {copied ? (
                <Check className="size-3.5 text-primary" aria-hidden />
              ) : (
                <Copy className="size-3.5" aria-hidden />
              )}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setNewKey(null)}
            className="mt-2 text-xs text-muted-foreground underline-offset-2 hover:underline"
          >
            Done, I saved it
          </button>
        </div>
      )}

      {creating && (
        <div className="mt-3 flex flex-col gap-3 rounded-md border border-border bg-background p-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium">Key name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.nativeEvent.isComposing &&
                  event.keyCode !== 229
                ) {
                  handleCreate();
                }
              }}
              placeholder="e.g. Production gateway"
              className="rounded-md border border-border bg-card px-2.5 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <fieldset>
            <legend className="text-xs font-medium">Scopes</legend>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {scopes.map((scope) => {
                const active = selectedScopes.includes(scope);
                return (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => toggleScope(scope)}
                    aria-pressed={active}
                    className={
                      active
                        ? "rounded-full border border-primary bg-primary px-2.5 py-1 font-mono text-xs text-primary-foreground"
                        : "rounded-full border border-border bg-card px-2.5 py-1 font-mono text-xs text-muted-foreground hover:bg-muted"
                    }
                  >
                    {scope}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCreate}
              disabled={pending || !name.trim()}
              className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground disabled:opacity-50"
            >
              {pending && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
              Create key
            </button>
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="rounded-md px-3 py-1.5 text-xs text-muted-foreground hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-xs text-destructive">
          {error}
        </p>
      )}

      <div className="mt-3 flex flex-col gap-2">
        {isLoading && <p className="text-xs text-muted-foreground">Loading keys…</p>}
        {!isLoading && loadError && (
          <p role="alert" className="text-xs text-destructive">
            {loadError instanceof Error ? loadError.message : "Could not load API keys."}
          </p>
        )}
        {!isLoading && !loadError && activeKeys.length === 0 && (
          <p className="text-xs text-muted-foreground">
            No API keys yet. Create one to call the gateway from another app or service.
          </p>
        )}
        {activeKeys.map((key) => (
          <div
            key={key.id}
            className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-3 py-2"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{key.name}</p>
              <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                {key.prefix}…{" · "}
                {key.scopes.join(", ")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleRevoke(key.id)}
              aria-label={`Revoke ${key.name}`}
              className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
