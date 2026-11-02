"use client";

import { useState, useMemo, useRef } from "react";
import {
  AlertCircle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  ExternalLink,
  Filter,
  Globe,
  Layers,
  Play,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useConnectedEcosystem } from "@/lib/platform/connected-ecosystem-client";
import {
  proposeWorkbenchCapability,
  approveWorkbenchCapabilityPlan,
} from "@/lib/workbench/governed-capability-flow";
import { verifyReceiptViaServerBoundary } from "@/lib/capability/receipt-client";
import { cn } from "@/lib/utils";
import { ConnectHostDrawer } from "./connect-host-drawer";

export type ResourceClassification = "host-exposed" | "separately_bound" | "unavailable";

export interface HostDiscoveredResource {
  id: string;
  name: string;
  type: "mcp_server" | "tool" | "skill" | "plugin" | "connector";
  host: string;
  classification: ResourceClassification;
  provider?: string;
  description?: string;
  status: "verified" | "discovered" | "activation_required";
}

interface CanaryProofRecord {
  planId: string;
  receiptId?: string;
  verifiedAt?: string;
  status: "verified" | "pending";
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function nonBlank(value: unknown): value is string { return typeof value === "string" && value.trim().length > 0; }

export function HostEnvironmentsView() {
  const ecosystem = useConnectedEcosystem();
  const [selectedClassification, setSelectedClassification] = useState<string>("all");
  const [selectedHost, setSelectedHost] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [testing, setTesting] = useState(false);
  const probeBusy = useRef(false);
  const [proofHistory, setProofHistory] = useState<CanaryProofRecord[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [connectDrawerOpen, setConnectDrawerOpen] = useState(false);

  const estate = ecosystem.data?.estate;

  // Only authenticated estate observations can establish discovered resources.
  const resources = useMemo(() => {
    const list: HostDiscoveredResource[] = [];
    if (ecosystem.loading || ecosystem.error) return list;
    if (estate?.providers) {
      estate.providers.forEach((p) => {
        p.accounts.forEach((acc) => {
          acc.routes.forEach((route) => {
            if (!list.some((r) => r.id === route.routeId)) {
              list.push({
                id: route.routeId,
                name: `${p.name} (${route.accessSurface})`,
                type: "connector",
                host: route.host || "Spine Network",
                classification:
                  route.classification === "HOST_EXPOSED"
                    ? "host-exposed"
                    : route.routeStatus === "verified" || route.routeStatus === "reachable"
                    ? "separately_bound"
                    : "unavailable",
                provider: p.id,
                description: `Route via ${route.serverId} · status: ${route.routeStatus}`,
                status:
                  route.routeStatus === "verified"
                    ? "verified"
                    : route.routeStatus === "reachable" ? "discovered" : "activation_required",
              });
            }
          });
        });
      });
    }
    return list;
  }, [estate, ecosystem.loading, ecosystem.error]);

  // Unique hosts
  const hostNames = useMemo(() => {
    const set = new Set(resources.map((r) => r.host));
    return Array.from(set).sort();
  }, [resources]);

  // Filtered resources
  const filteredResources = useMemo(() => {
    return resources.filter((item) => {
      if (selectedClassification !== "all" && item.classification !== selectedClassification) {
        return false;
      }
      if (selectedHost !== "all" && item.host !== selectedHost) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.host.toLowerCase().includes(q) ||
          (item.description && item.description.toLowerCase().includes(q)) ||
          (item.provider && item.provider.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [resources, selectedClassification, selectedHost, searchQuery]);

  // An echo check exercises the platform path; it cannot prove a selected host or cross-host resume.
  const handleRunCanary = async () => {
    if (probeBusy.current) return;
    probeBusy.current = true;
    setTesting(true);
    setErrorMessage(null);
    try {
      const proposed = await proposeWorkbenchCapability("spine.proof.echo", { message: `hce-canary-probe-${Date.now()}` });
      if (proposed.status !== "pending_approval" || !proposed.plan?.id || proposed.plan.capabilityId !== "spine.proof.echo") {
        throw new Error(proposed.message || "The connectivity check could not be prepared.");
      }
      const result = await approveWorkbenchCapabilityPlan(proposed.plan.id);
      if (result.error || result.planId !== proposed.plan.id || result.acknowledged !== true) {
        throw new Error(result.message || "The connectivity check was not acknowledged.");
      }
      const payload: unknown = result;
      const receiptId = record(payload) && (nonBlank(payload.receipt_id) ? payload.receipt_id : nonBlank(payload.receiptId) ? payload.receiptId : undefined);
      const verification = receiptId && record(payload)
        ? await verifyReceiptViaServerBoundary({ receiptId, executionPayload: payload }) : null;
      const verified = verification?.valid === true && verification.cryptographicallyVerified === true &&
        verification.reconciled === true && verification.receiptId === receiptId;
      const entry: CanaryProofRecord = {
        planId: proposed.plan.id,
        ...(receiptId ? { receiptId } : {}),
        ...(verified && verification ? { verifiedAt: verification.verifiedAt } : {}),
        status: verified ? "verified" : "pending",
      };
      setProofHistory((previous) => [entry, ...previous].slice(0, 10));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "The connectivity check is unavailable.");
    } finally { probeBusy.current = false; setTesting(false); }
  };
  const observationAvailable = !ecosystem.loading && !ecosystem.error && Boolean(estate);
  const verifiedProofs = proofHistory.filter((entry) => entry.status === "verified");

  return (
    <div className="space-y-6 p-6">
      {/* Top Banner / Header */}
      <div className="rounded-xl border border-[#D0E4FA] bg-gradient-to-r from-[#F0F7FF] via-[#EAF4FF] to-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#0176D3] text-white">
                <Sparkles className="size-4" />
              </span>
              <h1 className="text-xl font-bold tracking-tight text-[#032D60]">
                Host-Connected Environments (HCE)
              </h1>
              <span className="rounded-full border border-[#CEEAD6] bg-[#E6F4EA] px-2.5 py-0.5 text-xs font-semibold text-[#04844B]">
                One Access Governed
              </span>
            </div>
            <p className="mt-1 text-sm text-[#5C6F84]">
              Connected hosts, discovered tools and authorization status from your workspace.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConnectDrawerOpen(true)}
              className="border-[#0176D3] bg-[#F0F7FF] text-[#0176D3] hover:bg-[#E0EFFF] font-medium"
            >
              <Globe className="mr-1.5 size-3.5" />
              Connect AI Host
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => ecosystem.refetch()}
              className="border-[#D0E4FA] bg-white text-[#032D60] hover:bg-[#F0F7FF]"
            >
              <RefreshCw className="mr-1.5 size-3.5" />
              Refresh Estate
            </Button>
            <Button
              size="sm"
              onClick={() => void handleRunCanary()}
              disabled={testing}
              className="bg-[#0176D3] text-white hover:bg-[#0176D3]/90"
            >
              {testing ? (
                <>
                  <RefreshCw className="mr-1.5 size-3.5 animate-spin" />
                  Proving…
                </>
              ) : (
                <>
                  <Play className="mr-1.5 size-3.5 fill-current" />
                  Run Canary Probe
                </>
              )}
            </Button>
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5C6F84]">Reported Hosts</span>
              <Globe className="size-4 text-[#0176D3]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#032D60]">{observationAvailable ? hostNames.length : "—"}</div>
            <div className="mt-0.5 text-[11px] text-[#5C6F84]">
              {hostNames.join(", ")}
            </div>
          </div>

          <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5C6F84]">Discovered Assets</span>
              <Boxes className="size-4 text-[#0176D3]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#032D60]">{observationAvailable ? resources.length : "—"}</div>
            <div className="mt-0.5 text-[11px] text-[#5C6F84]">
              MCP servers, skills, tools, and bound routes
            </div>
          </div>

          <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5C6F84]">Authority Bindings</span>
              <Shield className="size-4 text-[#04844B]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#04844B]">
              {observationAvailable ? estate?.bindings.filter((binding) => binding.status === "verified").length : "—"} Verified
            </div>
            <div className="mt-0.5 text-[11px] text-[#5C6F84]">
              Authorization reported by connected sources
            </div>
          </div>

          <div className="rounded-lg border border-[#D0E4FA] bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5C6F84]">Execution Proof</span>
              <Zap className="size-4 text-[#0176D3]" />
            </div>
            <div className="mt-2 text-2xl font-bold text-[#032D60]">
              {verifiedProofs.length ? "Verified" : proofHistory.length ? "Pending verification" : "Not checked"}
            </div>
            <div className="mt-0.5 text-[11px] text-[#5C6F84]">
              {verifiedProofs.length ? `${verifiedProofs.length} verified receipts` : "Platform connectivity check"}
            </div>
          </div>
        </div>
      </div>

      {proofHistory.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Connectivity check results</CardTitle>
            <CardDescription>This check does not establish host execution or cross-host continuity.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {proofHistory.map((item) => <div key={item.planId} className="space-y-1 text-sm">
              <p role="status">{item.status === "verified" ? "Outcome verified" : "Check acknowledged — awaiting verification"}</p>
              <p className="break-all font-mono text-xs">Plan: {item.planId}</p>
              {item.receiptId && <p className="break-all font-mono text-xs">Receipt: {item.receiptId}</p>}
              {item.verifiedAt && <p className="text-xs">Verified: {item.verifiedAt}</p>}
            </div>)}
          </CardContent>
        </Card>
      )}

      {errorMessage && (
        <div role="alert" className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-xs text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {ecosystem.error && <p role="alert" className="text-sm text-destructive">Host discovery is unavailable. Refresh to try again.</p>}
      {/* Discovered Resources Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Classification Filters */}
            <Button
              variant={selectedClassification === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedClassification("all")}
              className={selectedClassification === "all" ? "bg-[#0176D3] text-white" : "border-[#D0E4FA]"}
            >
              All Assets ({resources.length})
            </Button>
            <Button
              variant={selectedClassification === "host-exposed" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedClassification("host-exposed")}
              className={selectedClassification === "host-exposed" ? "bg-[#0176D3] text-white" : "border-[#D0E4FA]"}
            >
              Host-Exposed ({resources.filter((r) => r.classification === "host-exposed").length})
            </Button>
            <Button
              variant={selectedClassification === "separately_bound" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedClassification("separately_bound")}
              className={selectedClassification === "separately_bound" ? "bg-[#0176D3] text-white" : "border-[#D0E4FA]"}
            >
              Separately Bound ({resources.filter((r) => r.classification === "separately_bound").length})
            </Button>
            <Button
              variant={selectedClassification === "unavailable" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedClassification("unavailable")}
              className={selectedClassification === "unavailable" ? "bg-[#0176D3] text-white" : "border-[#D0E4FA]"}
            >
              Unavailable ({resources.filter((r) => r.classification === "unavailable").length})
            </Button>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[#5C6F84]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assets or hosts…"
              className="pl-8 text-xs border-[#D0E4FA]"
            />
          </div>
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResources.map((item) => (
            <Card key={item.id} className="border-[#D0E4FA] bg-white transition-all hover:border-[#BAE0FF] hover:shadow-xs">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex size-6 items-center justify-center rounded-md bg-[#F0F7FF] text-[#0176D3]">
                      {item.type === "mcp_server" ? (
                        <Database className="size-3.5" />
                      ) : item.type === "connector" ? (
                        <Globe className="size-3.5" />
                      ) : (
                        <Cpu className="size-3.5" />
                      )}
                    </span>
                    <CardTitle className="text-sm font-semibold text-[#032D60]">
                      {item.name}
                    </CardTitle>
                  </div>

                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                      item.classification === "host-exposed"
                        ? "bg-[#E6F4EA] text-[#04844B] border border-[#CEEAD6]"
                        : item.classification === "separately_bound"
                        ? "bg-[#F0F7FF] text-[#0176D3] border border-[#BAE0FF]"
                        : "bg-muted text-muted-foreground border border-border"
                    )}
                  >
                    {item.classification === "host-exposed"
                      ? "Host Exposed"
                      : item.classification === "separately_bound"
                      ? "Separately Bound"
                      : "Unavailable"}
                  </span>
                </div>
                <CardDescription className="mt-1 text-xs text-[#5C6F84]">
                  {item.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2 border-t border-[#F0F7FF]">
                <div className="flex items-center justify-between text-xs text-[#5C6F84]">
                  <span>Host: <strong className="text-[#032D60]">{item.host}</strong></span>
                  <span className="capitalize">{item.type.replace("_", " ")}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredResources.length === 0 && (
          <div className="rounded-xl border border-dashed border-[#D0E4FA] p-8 text-center text-sm text-[#5C6F84]">
            {ecosystem.loading ? "Loading host resources…" : !observationAvailable ? "Host discovery is unavailable." : resources.length ? "No resources match these filters." : "No host resources reported yet."}
          </div>
        )}
      </div>

      {/* Connect Host / Marketplace Activation Drawer */}
      <ConnectHostDrawer
        open={connectDrawerOpen}
        onOpenChange={setConnectDrawerOpen}
      />
    </div>
  );
}
export default HostEnvironmentsView;
