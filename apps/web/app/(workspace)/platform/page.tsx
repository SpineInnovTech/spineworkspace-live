"use client";

// Platform index — rendered inside the canonical (workspace) layout.
// Links to platform modules with health summaries.

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Database, Activity, Wrench, Server, Globe, Cpu, FileText } from "lucide-react";

const PLATFORM_MODULES = [
  {
    id: "integrations",
    label: "Integrations",
    href: "/platform/integrations",
    icon: Database,
    description: "Connected systems and capability providers",
  },
  {
    id: "connectors",
    label: "Connector Catalog",
    href: "/platform/connectors",
    icon: Wrench,
    description: "Available connectors and adapter status",
  },
  {
    id: "health",
    label: "System Health",
    href: "/platform/health",
    icon: Activity,
    description: "Spine Fabric, database, and service health",
  },
  {
    id: "mcp",
    label: "MCP Pool",
    href: "/platform/mcp",
    icon: Server,
    description: "Model Context Protocol pool status",
  },
  {
    id: "capabilities",
    label: "Capabilities",
    href: "/platform/capabilities",
    icon: Cpu,
    description: "Capability registry and authorization",
  },
  {
    id: "governance",
    label: "Governance",
    href: "/platform/governance",
    icon: Shield,
    description: "Policy engine and approval workflows",
  },
  {
    id: "data-sources",
    label: "Data Sources",
    href: "/platform/data-sources",
    icon: Globe,
    description: "Source system registry and sync status",
  },
  {
    id: "evidence",
    label: "Evidence",
    href: "/platform/evidence",
    icon: FileText,
    description: "Execution evidence and audit trail",
  },
];

export default function PlatformPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Platform</h1>
        <p className="text-muted-foreground">
          Platform administration and connected ecosystem management.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {PLATFORM_MODULES.map((module) => {
          const Icon = module.icon;
          return (
            <Link key={module.id} href={module.href}>
              <Card className="hover:border-primary/30 transition-colors cursor-pointer">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-base">{module.label}</CardTitle>
                  </div>
                  <CardDescription>{module.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Operational
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
