"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, Database, Network, PlugZap, Sparkles, Users } from "lucide-react";
import { Button } from "@spineworkspace/design-system/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@spineworkspace/design-system/components/ui/card";

import { OverviewAccess } from "@/components/overview/overview-access";
import { OverviewCapabilities } from "@/components/overview/overview-capabilities";
import { OverviewConnections } from "@/components/overview/overview-connections";
import { OverviewStats } from "@/components/overview/overview-stats";
import { useApiKeys, useSharedConnections } from "@/lib/api-client";
import { useDiscovery } from "@/lib/hooks/use-discovery";

function QuickAction({
  label,
  description,
  href,
  icon: Icon,
}: {
  label: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-accent"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="block text-xs text-muted-foreground">{description}</span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}

function GettingStartedStep({
  step,
  title,
  description,
  href,
  cta,
  done,
  primary,
}: {
  step: number;
  title: string;
  description: string;
  href: string;
  cta: string;
  done: boolean | null;
  primary?: boolean;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Step {step}</p>
        {done === null ? null : done ? (
          <CheckCircle2 className="size-4 text-success" aria-label="Complete" />
        ) : (
          <Circle className="size-4 text-muted-foreground" aria-label="Not started" />
        )}
      </div>
      <p className="mt-1 text-sm font-medium">{title}</p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
      <Button size="sm" variant={primary && !done ? "default" : "outline"} className="mt-3" asChild>
        <Link href={href}>{cta}</Link>
      </Button>
    </div>
  );
}

export default function PlatformOverviewPage() {
  const { discovery, state: discoveryState } = useDiscovery();
  const connectionsQuery = useSharedConnections();
  const keysQuery = useApiKeys();

  const connections = connectionsQuery.data?.connections ?? [];
  const connectionsKnown = !connectionsQuery.isLoading && !connectionsQuery.error;
  const keys = keysQuery.data?.keys ?? [];
  const keysKnown = !keysQuery.isLoading && !keysQuery.error;

  const hasConnection = connectionsKnown ? connections.some((c) => c.status === "connected") : null;
  const hasActiveKey = keysKnown ? keys.some((k) => !k.revokedAt) : null;

  return (
    <div className="space-y-6 p-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Platform</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">Overview</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
          Workspace identity, resolved capabilities, shared connections, and access for your organization.
        </p>
      </div>

      <OverviewStats
        discovery={discovery}
        discoveryState={discoveryState}
        connections={connectionsKnown ? connections : null}
        connectionsLoading={connectionsQuery.isLoading}
        connectionsError={Boolean(connectionsQuery.error)}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <OverviewConnections
          connections={connections}
          isLoading={connectionsQuery.isLoading}
          error={connectionsQuery.error ?? null}
        />

        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quick actions</h2>
          <QuickAction label="Connect a capability" description="Browse the ecosystem" href="/platform/connector-marketplace" icon={Network} />
          <QuickAction label="Manage integrations" description="Credentials & sync status" href="/platform/integration-manager" icon={PlugZap} />
          <QuickAction label="Explore knowledge" description="Documents & context" href="/platform/knowledge" icon={Database} />
          <QuickAction label="Invite members" description="Users & roles" href="/platform/users" icon={Users} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <OverviewCapabilities discovery={discovery} discoveryState={discoveryState} />
        <OverviewAccess keys={keys} isLoading={keysQuery.isLoading} error={keysQuery.error ?? null} />
      </div>

      <Card className="border-primary/20 bg-primary/[0.02]">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Sparkles className="size-4 text-primary" aria-hidden />
            Getting started
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            <GettingStartedStep
              step={1}
              title="Connect your first provider"
              description="Authorize a connector once; every SpineWorkspace app reuses the grant."
              href="/platform/connector-marketplace"
              cta="Browse ecosystem"
              done={hasConnection}
              primary
            />
            <GettingStartedStep
              step={2}
              title="Issue an API key"
              description="Give agents and services scoped, revocable access to this workspace."
              href="/platform/api-keys"
              cta="Manage API keys"
              done={hasActiveKey}
            />
            <GettingStartedStep
              step={3}
              title="Review the configuration fabric"
              description="Confirm which manifests bind this deployment and where each value comes from."
              href="/platform/configuration-fabric"
              cta="Open fabric"
              done={null}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
