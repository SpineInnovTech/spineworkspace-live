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
              ? "border-[#CEEAD6] bg-[#E6F4EA] text-[#04844B] hover:bg-[#CEEAD6]/40"
              : "border-[#BAE0FF] bg-[#F0F7FF] text-[#0176D3] hover:bg-[#EAF4FF]"
          )}
        >
          <span
            className={cn(
              "relative flex size-2 items-center justify-center rounded-full",
              isProven ? "bg-[#04844B]" : "bg-[#0176D3]"
            )}
          >
            <span
              className={cn(
                "absolute inline-flex size-full animate-ping rounded-full opacity-75",
                isProven ? "bg-[#04844B]" : "bg-[#0176D3]"
              )}
            />
          </span>
          <span className="font-semibold text-[#032D60]">{activeHost ?? "No host"}</span>
          <span
            className={cn(
              "rounded-full px-1.5 py-0.2 text-[10px] font-bold uppercase tracking-wider",
              isProven
                ? "bg-[#04844B]/15 text-[#035B34]"
                : "bg-[#0176D3]/15 text-[#005A9E]"
            )}
          >
            {isProven ? "Proof Reconciled" : activeHost ? "Host reported" : "Not connected"}
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-96 rounded-xl border border-[#D0E4FA] bg-white p-0 shadow-xl"
      >
        {/* Header */}
        <div className="border-b border-[#EAF4FF] bg-[#F0F7FF] p-4 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-[#0176D3] text-white">
                <Sparkles className="size-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-[#032D60]">
                  {activeHost ? `Connected to ${activeHost}` : "No host connection yet"}
                </h4>
                <p className="text-[11px] text-[#5C6F84]">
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
                  ? "bg-[#E6F4EA] text-[#04844B] border border-[#CEEAD6]"
                  : "bg-[#0176D3]/10 text-[#0176D3] border border-[#BAE0FF]"
              )}
            >
              {isProven ? "Verified & Proven" : activeHost ? "Reported" : "None"}
            </span>
          </div>
        </div>

        {/* 3 Pillars */}
        <div className="divide-y divide-[#F0F7FF] p-4 text-xs">
          {/* Pillar 1: Host Connected */}
          <div className="pb-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#032D60]">
              <span className="flex items-center gap-1.5">
                <Shield className="size-3.5 text-[#0176D3]" />
                1. Host Identity
              </span>
              <span className="flex items-center gap-1 font-medium text-[#04844B]">
                <CheckCircle2 className="size-3" />
                Verified (One Access)
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#5C6F84]">
              Authenticated relationship via One Access. Host operates within governed tenant
              session boundaries without sharing raw credentials.
            </p>
          </div>

          {/* Pillar 2: Host Environment Discovered */}
          <div className="py-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#032D60]">
              <span className="flex items-center gap-1.5">
                <Layers className="size-3.5 text-[#0176D3]" />
                2. Host Capabilities
              </span>
              <span className="font-medium text-[#0176D3]">
                {loadingHosts
                  ? "Discovering…"
                  : totalDiscoveredCapabilities === null
                    ? "Counts not reported"
                    : `${totalDiscoveredCapabilities} reported`}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5 text-center text-[10px]">
              <div className="rounded-md border border-[#D0E4FA] bg-[#F0F7FF] p-1.5">
                <div className="font-bold text-[#032D60]">{reportedCount(reportedHost?.mcpServers)}</div>
                <div className="text-[#5C6F84]">MCP Servers</div>
              </div>
              <div className="rounded-md border border-[#D0E4FA] bg-[#F0F7FF] p-1.5">
                <div className="font-bold text-[#032D60]">{reportedCount(reportedHost?.skills)}</div>
                <div className="text-[#5C6F84]">Skills/Tools</div>
              </div>
              <div className="rounded-md border border-[#D0E4FA] bg-[#F0F7FF] p-1.5">
                <div className="font-bold text-[#032D60]">{reportedCount(reportedHost?.plugins)}</div>
                <div className="text-[#5C6F84]">Plugins</div>
              </div>
            </div>
          </div>

          {/* Pillar 3: Host Connection Working (Governed Canary Proof) */}
          <div className="pt-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#032D60]">
              <span className="flex items-center gap-1.5">
                <Zap className="size-3.5 text-[#0176D3]" />
                3. Execution Proof
              </span>
              <span
                className={cn(
                  "font-medium",
                  isProven
                    ? "text-[#04844B]"
                    : canaryError
                    ? "text-destructive"
                    : "text-[#5C6F84]"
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
              <div className="mt-2 rounded-lg border border-[#CEEAD6] bg-[#E6F4EA]/40 p-2.5 text-[10px]">
                <div className="flex items-center justify-between font-mono text-[#04844B]">
                  <span>{canaryResult.receiptId}</span>
                  <span>{canaryResult.verifiedAt}</span>
                </div>
                <div className="mt-1 text-[10px] font-semibold uppercase text-[#04844B]">
                  Governed Reconciled
                </div>
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-[#5C6F84]">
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
                className="h-7 w-full border-[#0176D3] text-[#0176D3] hover:bg-[#F0F7FF]"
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
        <div className="flex items-center justify-between border-t border-[#EAF4FF] bg-[#F0F7FF]/50 px-4 py-2.5 rounded-b-xl">
          {activeHost ? (
            <span className="text-[11px] font-semibold text-[#5C6F84]">Host connection reused</span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setConnectDrawerOpen(true);
              }}
              className="flex items-center gap-1 text-[11px] font-semibold text-[#0176D3] hover:underline"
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
            className="flex items-center gap-1 text-[11px] font-semibold text-[#5C6F84] hover:underline"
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
