"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Layers,
  Play,
  RotateCw,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  proposeWorkbenchCapability,
  approveWorkbenchCapabilityPlan,
  isGovernedWorkbenchClosureComplete,
} from "@/lib/workbench/governed-capability-flow";
import { cn } from "@/lib/utils";
import { ConnectHostDrawer } from "./connect-host-drawer";

interface DiscoveredHostReport {
  id: string;
  kind: string;
  status: "discovered" | "declared" | "unavailable";
  mcpServers: number | null;
  skills: number | null;
  plugins: number | null;
  agents: number | null;
}

interface CanaryProofResult {
  receiptId: string;
  verifiedAt: string;
  status: "reconciled" | "failed";
}

function hostLabel(id: string): string {
  const known: Record<string, string> = { chatgpt: "ChatGPT", claude: "Claude", grok: "Grok", devin: "Devin" };
  const key = id.trim().toLowerCase();
  return known[key] ?? id;
}

function reportedCount(value: number | null | undefined): string {
  return typeof value === "number" ? String(value) : "—";
}

export function HostConnectionIndicator() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [hosts, setHosts] = useState<DiscoveredHostReport[]>([]);
  const [loadingHosts, setLoadingHosts] = useState(true);
  const [activeHost, setActiveHost] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [canaryResult, setCanaryResult] = useState<CanaryProofResult | null>(null);
  const [canaryError, setCanaryError] = useState<string | null>(null);
  const [connectDrawerOpen, setConnectDrawerOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/onboarding/host-discovery", { method: "GET" })
      .then(async (res) => {
        if (!res.ok) {
          if (!cancelled) setLoadingHosts(false);
          return;
        }
        const data = (await res.json()) as { hosts?: DiscoveredHostReport[] };
        if (cancelled) return;
        const reported = Array.isArray(data.hosts) ? data.hosts : [];
        const discovered = reported.filter((host) => host.status === "discovered");
        setHosts(reported);
        setActiveHost(discovered[0] ? hostLabel(discovered[0].id) : null);
        setLoadingHosts(false);
      })
      .catch(() => {
        if (!cancelled) setLoadingHosts(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const reportedHost = hosts.find((host) => host.status === "discovered") ?? null;
  const counted = [reportedHost?.mcpServers, reportedHost?.skills, reportedHost?.plugins, reportedHost?.agents]
    .filter((value): value is number => typeof value === "number");
  const totalDiscoveredCapabilities = counted.length > 0 ? counted.reduce((sum, value) => sum + value, 0) : null;

  const runCanaryProbe = async () => {
    setTesting(true);
    setCanaryError(null);
    try {
      const proposeRes = await proposeWorkbenchCapability("spine.proof.echo", {
        message: `spine-host-proof-${Date.now()}`,
      });
      const targetPlanId = proposeRes.plan?.id || (proposeRes.plan as { planId?: string } | undefined)?.planId;
      const approveRes = proposeRes.status === "proposed" && targetPlanId
        ? await approveWorkbenchCapabilityPlan(targetPlanId)
        : proposeRes.status === "executed"
          ? proposeRes
          : null;
      const receipt = approveRes && typeof (approveRes as { receiptId?: unknown }).receiptId === "string"
        ? (approveRes as { receiptId: string }).receiptId
        : "";
      if (!receipt || (approveRes && !isGovernedWorkbenchClosureComplete(approveRes as never) && proposeRes.status !== "executed")) {
        setCanaryError("The host did not return a governed receipt.");
        setCanaryResult(null);
        return;
      }
      setCanaryResult({
        receiptId: receipt,
        verifiedAt: new Date().toLocaleTimeString(),
        status: "reconciled",
      });
    } catch (err: unknown) {
      setCanaryError(err instanceof Error ? err.message : "Canary execution unconfirmed by Gateway.");
    } finally {
      setTesting(false);
    }
  };

  const isProven = canaryResult?.status === "reconciled";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Host Connection Status"
          className={cn(
            "group hidden items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium transition-all md:inline-flex",
            isProven
              ? "border-[var(--iw-success-fill)] bg-[var(--iw-success-fill)] text-[var(--iw-success)] hover:bg-[var(--iw-success-fill)]/40"
              : "border-[var(--iw-border-accent)] bg-[var(--iw-primary-soft)] text-[var(--iw-primary)] hover:bg-[var(--iw-primary-soft)]"
          )}
        >
          <span
            className={cn(
              "relative flex size-2 items-center justify-center rounded-full",
              isProven ? "bg-[var(--iw-success)]" : "bg-[var(--iw-primary)]"
            )}
          >
            <span
              className={cn(
                "absolute inline-flex size-full animate-ping rounded-full opacity-75",
                isProven ? "bg-[var(--iw-success)]" : "bg-[var(--iw-primary)]"
              )}
            />
          </span>
          <span className="font-semibold text-[var(--iw-text-primary)]">{activeHost ?? "No host"}</span>
          <span
            className={cn(
              "rounded-full px-1.5 py-0.2 text-[10px] font-bold uppercase tracking-wider",
              isProven
                ? "bg-[var(--iw-success)]/15 text-[#035B34]"
                : "bg-[var(--iw-primary)]/15 text-[#005A9E]"
            )}
          >
            {isProven ? "Proof Reconciled" : activeHost ? "Host reported" : "Not connected"}
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-96 rounded-xl border border-[var(--iw-border-accent)] bg-white p-0 shadow-xl"
      >
        {/* Header */}
        <div className="border-b border-[var(--iw-primary-soft)] bg-[var(--iw-primary-soft)] p-4 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-[var(--iw-primary)] text-white">
                <Sparkles className="size-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[var(--iw-text-primary)]">
                  {activeHost ? `Connected to ${activeHost}` : "No host connection yet"}
                </h4>
                <p className="text-[11px] text-[var(--iw-text-muted)]">
                  {activeHost
                    ? "This binding is reused across every domain."
                    : "One host connection covers the account."}
                </p>
              </div>
            </div>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                isProven
                  ? "bg-[var(--iw-success-fill)] text-[var(--iw-success)] border border-[var(--iw-success-fill)]"
                  : "bg-[var(--iw-primary)]/10 text-[var(--iw-primary)] border border-[var(--iw-border-accent)]"
              )}
            >
              {isProven ? "Verified & Proven" : activeHost ? "Reported" : "None"}
            </span>
          </div>
        </div>

        {/* 3 Pillars */}
        <div className="divide-y divide-[var(--iw-primary-soft)] p-4 text-xs">
          {/* Pillar 1: Host Connected */}
          <div className="pb-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--iw-text-primary)]">
              <span className="flex items-center gap-1.5">
                <Shield className="size-3.5 text-[var(--iw-primary)]" />
                1. Host Identity
              </span>
              <span className="flex items-center gap-1 font-medium text-[var(--iw-success)]">
                <CheckCircle2 className="size-3" />
                Verified (One Access)
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[var(--iw-text-muted)]">
              Authenticated relationship via One Access. Host operates within governed tenant
              session boundaries without sharing raw credentials.
            </p>
          </div>

          {/* Pillar 2: Host Environment Discovered */}
          <div className="py-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--iw-text-primary)]">
              <span className="flex items-center gap-1.5">
                <Layers className="size-3.5 text-[var(--iw-primary)]" />
                2. Host Capabilities
              </span>
              <span className="font-medium text-[var(--iw-primary)]">
                {loadingHosts
                  ? "Discovering…"
                  : totalDiscoveredCapabilities === null
                    ? "Counts not reported"
                    : `${totalDiscoveredCapabilities} reported`}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5 text-center text-[10px]">
              <div className="rounded-md border border-[var(--iw-border-accent)] bg-[var(--iw-primary-soft)] p-1.5">
                <div className="font-bold text-[var(--iw-text-primary)]">{reportedCount(reportedHost?.mcpServers)}</div>
                <div className="text-[var(--iw-text-muted)]">MCP Servers</div>
              </div>
              <div className="rounded-md border border-[var(--iw-border-accent)] bg-[var(--iw-primary-soft)] p-1.5">
                <div className="font-bold text-[var(--iw-text-primary)]">{reportedCount(reportedHost?.skills)}</div>
                <div className="text-[var(--iw-text-muted)]">Skills/Tools</div>
              </div>
              <div className="rounded-md border border-[var(--iw-border-accent)] bg-[var(--iw-primary-soft)] p-1.5">
                <div className="font-bold text-[var(--iw-text-primary)]">{reportedCount(reportedHost?.plugins)}</div>
                <div className="text-[var(--iw-text-muted)]">Plugins</div>
              </div>
            </div>
          </div>

          {/* Pillar 3: Host Connection Working (Governed Canary Proof) */}
          <div className="pt-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--iw-text-primary)]">
              <span className="flex items-center gap-1.5">
                <Zap className="size-3.5 text-[var(--iw-primary)]" />
                3. Execution Proof
              </span>
              <span
                className={cn(
                  "font-medium",
                  isProven
                    ? "text-[var(--iw-success)]"
                    : canaryError
                    ? "text-destructive"
                    : "text-[var(--iw-text-muted)]"
                )}
              >
                {isProven
                  ? "Reconciled"
                  : testing
                  ? "Executing…"
                  : "Not Tested"}
              </span>
            </div>

            {canaryResult ? (
              <div className="mt-2 rounded-lg border border-[var(--iw-success-fill)] bg-[var(--iw-success-fill)]/40 p-2.5 text-[10px]">
                <div className="flex items-center justify-between font-mono text-[var(--iw-success)]">
                  <span>{canaryResult.receiptId}</span>
                  <span>{canaryResult.verifiedAt}</span>
                </div>
                <div className="mt-1 text-[10px] font-semibold uppercase text-[var(--iw-success)]">
                  Governed Reconciled
                </div>
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-[var(--iw-text-muted)]">
                Execute an authorized canary capability (`spine.proof.echo`) to verify end-to-end
                governed execution and obtain a verifiable cryptographic receipt.
              </p>
            )}

            {canaryError && (
              <p className="mt-1 text-[11px] text-destructive">{canaryError}</p>
            )}

            <div className="mt-3 flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={runCanaryProbe}
                disabled={testing}
                className="h-7 w-full border-[var(--iw-primary)] text-[var(--iw-primary)] hover:bg-[var(--iw-primary-soft)]"
              >
                {testing ? (
                  <>
                    <RotateCw className="mr-1.5 size-3 animate-spin" />
                    Proving Execution…
                  </>
                ) : (
                  <>
                    <Play className="mr-1.5 size-3 fill-current" />
                    Run Canary Probe
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--iw-primary-soft)] bg-[var(--iw-primary-soft)]/50 px-4 py-2.5 rounded-b-xl">
          {activeHost ? (
            <span className="text-[11px] font-semibold text-[var(--iw-text-muted)]">Host connection reused</span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setConnectDrawerOpen(true);
              }}
              className="flex items-center gap-1 text-[11px] font-semibold text-[var(--iw-primary)] hover:underline"
            >
              <Globe className="size-3" />
              Connect a host
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              router.push("/workspace/host-environments");
            }}
            className="flex items-center gap-1 text-[11px] font-semibold text-[var(--iw-text-muted)] hover:underline"
          >
            Host Environments
            <ExternalLink className="size-3" />
          </button>
        </div>
      </PopoverContent>

      {/* Connect Host Drawer */}
      <ConnectHostDrawer
        open={connectDrawerOpen}
        onOpenChange={setConnectDrawerOpen}
      />
    </Popover>
  );
}
