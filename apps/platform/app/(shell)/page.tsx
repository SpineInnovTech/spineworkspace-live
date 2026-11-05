"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, Database, Network, PlugZap, Users } from "lucide-react";
import { Button, PageHeader, Panel } from "@spineworkspace/design-system";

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
      className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/30 hover:bg-accent"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="block text-xs leading-5 text-muted-foreground">{description}</span>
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
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Step {step}</p>
        {done === null ? null : done ? (
          <CheckCircle2 className="size-4 text-success" aria-label="Complete" />
        ) : (
          <Circle className="size-4 text-muted-foreground" aria-label="Not started" />
        )}
      </div>
      <p className="mt-2 text-sm font-medium text-foreground">{title}</p>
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

  const hasConnection = connectionsKnown ? connections.some((connection) => connection.status === "connected") : null;
  const hasActiveKey = keysKnown ? keys.some((key) => !key.revokedAt) : null;

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Platform"
        title="Overview"
        description="Workspace identity, resolved capabilities, shared connections, and access for your organization."
      />

      <div className="flex flex-col gap-6 px-4 lg:px-6">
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

          <Panel title="Quick actions" description="Common workspace setup and management tasks">
            <div className="flex flex-col gap-3">
              <QuickAction
                label="Connect a capability"
                description="Browse the ecosystem"
                href="/platform/connector-marketplace"
                icon={Network}
              />
              <QuickAction
                label="Manage integrations"
                description="Credentials & sync status"
                href="/platform/integration-manager"
                icon={PlugZap}
              />
              <QuickAction
                label="Explore knowledge"
                description="Documents & context"
                href="/platform/knowledge"
                icon={Database}
              />
              <QuickAction
                label="Invite members"
                description="Users & roles"
                href="/platform/users"
                icon={Users}
              />
            </div>
          </Panel>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <OverviewCapabilities discovery={discovery} discoveryState={discoveryState} />
          <OverviewAccess keys={keys} isLoading={keysQuery.isLoading} error={keysQuery.error ?? null} />
        </div>

        <Panel
          title="Getting started"
          description="Set up the workspace once, then reuse its governed context everywhere."
          className="border-primary/20 bg-primary/[0.02]"
        >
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
        </Panel>
      </div>
    </div>
  );
}
