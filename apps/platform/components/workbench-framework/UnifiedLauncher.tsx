"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Panel, Badge } from "@spineworkspace/design-system/primitives";
import {
  CONTROL_NAV_GROUP,
  CUSTOMER_NAV_GROUPS,
  visibleGroupsForRole,
  type NavGroup,
} from "@/lib/navigation-catalog";

export interface UnifiedLauncherProps {
  profile: string;
  surface?: "customer-platform" | "platform-administration" | "internal-control" | "human-workbench" | "twin-workbench";
}

type LauncherTab = "all" | "customer-success" | "technical-operations" | "control";

/** Unified launcher with explicit Account Success and TAM destinations. */
export function UnifiedLauncher({ profile, surface = "customer-platform" }: UnifiedLauncherProps) {
  const [tab, setTab] = useState<LauncherTab>("all");
  const groups = useMemo(() => {
    const customer = visibleGroupsForRole(CUSTOMER_NAV_GROUPS, profile).filter((group) =>
      surface === "customer-platform" ? true : group.surface === surface
    );
    const control = surface === "internal-control" || profile === "admin" ? [CONTROL_NAV_GROUP] : [];
    return [...customer, ...control];
  }, [profile, surface]);

  const filtered = useMemo(() => {
    if (tab === "all") return groups;
    if (tab === "control") return groups.filter((group) => group.id === "control");
    return groups.filter((group) => group.id === tab);
  }, [groups, tab]);

  return (
    <Panel title="Unified launcher" description={`Surface ${surface} · profile ${profile}`}>
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <TabChip active={tab === "all"} onClick={() => setTab("all")} label="All" />
          <TabChip
            active={tab === "customer-success"}
            onClick={() => setTab("customer-success")}
            label="Account Success"
          />
          <TabChip
            active={tab === "technical-operations"}
            onClick={() => setTab("technical-operations")}
            label="TAM / Technical Ops"
          />
          <TabChip active={tab === "control"} onClick={() => setTab("control")} label="Control Board" />
        </div>

        <div className="space-y-4">
          {filtered.map((group) => (
            <GroupBlock key={group.id} group={group} />
          ))}
          {filtered.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border px-3 py-8 text-center text-sm text-muted-foreground">
              No destinations for this filter and profile.
            </p>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}

function TabChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "rounded-md bg-primary px-3 py-1 text-sm text-primary-foreground"
          : "rounded-md bg-muted px-3 py-1 text-sm text-foreground"
      }
    >
      {label}
    </button>
  );
}

function GroupBlock({ group }: { group: NavGroup }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium">{group.label}</p>
          <Badge variant="neutral">{group.surface}</Badge>
          <Badge variant="info">{group.module}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">{group.destinations.length} destinations</p>
      </div>
      <div className="divide-y divide-border">
        {group.destinations.map((dest) => (
          <Link
            key={dest.id}
            href={dest.route}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/30"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium">{dest.label}</p>
                <Badge
                  variant={
                    dest.binding === "bound" ? "success" : dest.binding === "contract" ? "warning" : "neutral"
                  }
                >
                  {dest.binding}
                </Badge>
                {dest.contractName ? <Badge variant="info">{dest.contractName}</Badge> : null}
              </div>
              <p className="text-sm text-muted-foreground">{dest.route}</p>
              {dest.description ? <p className="text-sm text-muted-foreground">{dest.description}</p> : null}
            </div>
            <span className="text-sm text-primary">Open</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
