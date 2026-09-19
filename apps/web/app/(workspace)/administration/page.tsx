"use client";

// Administration index — rendered inside the canonical (workspace) layout
// so it gets the IAAppShell automatically. Links to admin sub-pages,
// permission-aware via the projection profile.

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Users, CreditCard, Building2, Database, Settings } from "lucide-react";

const ADMIN_SECTIONS = [
  {
    id: "users",
    label: "Users & Roles",
    href: "/administration/users",
    icon: Users,
    description: "Manage workspace users, roles, and permissions",
  },
  {
    id: "billing",
    label: "Plan & Usage",
    href: "/administration/billing",
    icon: CreditCard,
    description: "Subscription, billing, and usage limits",
  },
  {
    id: "workspace",
    label: "Workspace Settings",
    href: "/administration/workspace",
    icon: Building2,
    description: "Tenant configuration and workspace policies",
  },
  {
    id: "connectors",
    label: "Connector Governance",
    href: "/platform/integrations",
    icon: Database,
    description: "Manage authorized connector integrations",
  },
  {
    id: "security",
    label: "Security & Compliance",
    href: "/administration/security",
    icon: Shield,
    description: "Audit logs, data residency, and compliance policies",
  },
  {
    id: "settings",
    label: "System Settings",
    href: "/administration/settings",
    icon: Settings,
    description: "Platform configuration and feature flags",
  },
];

export default function AdministrationPage() {
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Administration</h1>
        <p className="text-muted-foreground">
          Organization and workspace control. Permission-aware — only sections you are authorized to
          manage are shown.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ADMIN_SECTIONS.map((section) => {
          const Icon = section.icon;
          return (
            <Link key={section.id} href={section.href}>
              <Card className="hover:border-primary/30 transition-colors cursor-pointer">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <CardTitle className="text-base">{section.label}</CardTitle>
                  </div>
                  <CardDescription>{section.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
