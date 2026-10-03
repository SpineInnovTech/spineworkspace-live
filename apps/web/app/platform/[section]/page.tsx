"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type PlatformSectionCopy = { title: string; description: string };

const PLATFORM_COPY: Record<string, PlatformSectionCopy> = {
  "integration-manager": {
    title: "Integration Manager",
    description: "Connections reported by the gateway. This page does not invent connector health.",
  },
  "connected-ecosystem": {
    title: "Connected Ecosystem",
    description: "Permitted information and actions from approved tools. No catalog is shown as connection state.",
  },
  "activation-hub": {
    title: "Activation Hub",
    description: "Activation state is not loaded from a live source on this page.",
  },
  "capability-manager": {
    title: "Capability Manager",
    description: "Capability grants are not loaded from Governance on this page.",
  },
  "mcp-pool": {
    title: "MCP Pool",
    description: "MCP server sessions are not loaded from the pool on this page.",
  },
  "ai-models": {
    title: "AI Models",
    description: "Model routing is not loaded from the intelligence plane on this page.",
  },
  "memory-continuity": {
    title: "Memory & Continuity",
    description: "Promoted memory is not loaded from org memory on this page.",
  },
  knowledge: {
    title: "Knowledge",
    description: "Knowledge records are not loaded from Spine on this page.",
  },
  automation: {
    title: "Automation",
    description: "Automation runs are not loaded from a live source on this page.",
  },
  pipelines: {
    title: "Pipelines",
    description: "Pipeline runs are not loaded from a live source on this page.",
  },
  governance: {
    title: "Governance",
    description: "Governance decisions are not loaded from Govern on this page.",
  },
  observability: {
    title: "Observability",
    description: "Runtime health is not loaded from a live source on this page.",
  },
};

import {
  usePlatformConnectors,
  usePlatformHealth,
  useTriggerSync,
} from "@/lib/platform/hooks";
import { PlatformClientError } from "@/lib/platform/client";
import { resolvePlatformSection } from "@/lib/platform/section-routes";
import { SectionLedger } from "@/components/shell/section-ledger";

export default function PlatformDynamicPage() {
  const params = useParams();
  const { toast } = useToast();
  const sectionKey = resolvePlatformSection(params?.section as string | undefined);
  const config = PLATFORM_COPY[sectionKey] ?? {
    title: sectionKey,
    description: "No live source is bound for this section.",
  };
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const {
    connectors,
    error: connectorsError,
    mutate: mutateConnectors,
  } = usePlatformConnectors();
  const { isOnline: isGatewayOnline, isLoading: healthLoading } = usePlatformHealth();
  const { triggerSync } = useTriggerSync();

  const connectorsDenied =
    connectorsError instanceof PlatformClientError &&
    (connectorsError.status === 401 || connectorsError.status === 403);

  const handleAction = async (item: { id: string; title: string; provider?: string }) => {
    if (sectionKey === "integration-manager" || sectionKey === "connected-ecosystem") {
      const provider = item.provider || item.title.toLowerCase().split(" ")[0];
      try {
        await triggerSync(provider, item.id);
        toast({
          title: "Live Sync Triggered",
          description: `Dispatched background synchronization for ${item.title} to Gateway.`,
        });
      } catch {
        toast({
          title: "Sync was not confirmed",
          description: `${item.title} was not marked synced. The gateway did not confirm the command.`,
        });
      }
    } else {
      toast({
        title: "Not wired",
        description: `${item.title} has no governed platform command on this page.`,
      });
    }
  };

  // Compute live items combining static catalogue + live connector state
  const liveItems =
    sectionKey === "integration-manager"
      ? connectors.map((c) => ({
          id: c.id,
          title: c.displayName || c.provider,
          description: `Status: ${c.status} · Auth: ${c.authType} · Records: ${c.recordCount ?? 0}`,
          status: (c.status === "healthy" || c.status === "connected" ? "healthy" : "active") as
            | "healthy"
            | "active",
          meta: c.lastSyncAt ? `Synced ${new Date(c.lastSyncAt).toLocaleTimeString()}` : "Active",
          tags: [c.authType.toUpperCase(), c.provider],
          provider: c.provider,
        }))
      : [];

  const filteredItems = liveItems.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const usingLiveConnectors = sectionKey === "integration-manager" && connectors.length > 0;
  const freshness = connectorsDenied
    ? "Access denied — the gateway refused the connector list for this identity."
    : healthLoading
    ? "Checking whether the gateway is reachable."
    : isGatewayOnline
      ? usingLiveConnectors
        ? `${connectors.length} connections reported by the gateway.`
        : sectionKey === "integration-manager"
          ? "No connections reported by the gateway."
          : "No live source is bound for this section."
      : "Gateway is not reachable. No catalog was substituted.";

  return (
    <SectionLedger
      title={config.title}
      summary={config.description}
      freshness={freshness}
      query={searchQuery}
      onQuery={setSearchQuery}
      onRefresh={() => {
        void mutateConnectors();
        toast({
          title: "Refreshed",
          description: "Asked the gateway for the current connection list.",
        });
      }}
      rows={filteredItems.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        status: usingLiveConnectors ? item.status : "Catalog",
        meta: usingLiveConnectors ? item.meta : undefined,
      }))}
      notice={
        connectorsDenied
          ? "You are not permitted to read the connector list for this tenant."
          : notice
      }
      onInspect={(row) => {
        setNotice(`Inspection requested for ${row.title}.`);
        const item = filteredItems.find((candidate) => candidate.id === row.id);
        if (item) void handleAction(item);
      }}
      empty={
        searchQuery
          ? `Nothing in ${config.title} matches that search.`
          : `${config.title} has no rows yet.`
      }
    />
  );
}
