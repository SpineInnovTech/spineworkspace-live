import type { LucideIcon } from "lucide-react";
import {
  LayoutGrid,
  Waypoints,
  Plug,
  GitCompareArrows,
  ShieldCheck,
  Sparkles,
  SlidersHorizontal,
  Rocket,
  Bell,
  Settings,
  ShieldAlert,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
}

export interface NavGroupDef {
  label: string;
  items: NavItem[];
}

export const navGroups: NavGroupDef[] = [
  {
    label: "Platform",
    items: [
      { href: "/workbench", label: "Workbench", icon: LayoutGrid, description: "Your daily operating surface" },
      { href: "/bridge", label: "Continuity Bridge", icon: GitCompareArrows, description: "Cross-system continuity" },
      { href: "/integrations", label: "Integration Manager", icon: Plug, description: "Connections & providers" },
      { href: "/pipeline", label: "Data Pipeline", icon: Waypoints, description: "Hydration status" },
      { href: "/twin", label: "AI Twin", icon: Sparkles, description: "Proactive insights" },
    ],
  },
  {
    label: "Governance",
    items: [
      { href: "/governance", label: "Approvals", icon: ShieldCheck, description: "Approvals & policy" },
    ],
  },
  {
    label: "Configuration",
    items: [
      { href: "/configuration", label: "Configuration Manager", icon: SlidersHorizontal, description: "Infrastructure & workspace config" },
      { href: "/activation", label: "Activation Bridge", icon: Rocket, description: "Workspace activation" },
    ],
  },
  {
    label: "Settings",
    items: [
      { href: "/notifications", label: "Notifications", icon: Bell, description: "Recent activity" },
      { href: "/settings", label: "Settings", icon: Settings, description: "Workspace preferences" },
    ],
  },
];

export const primaryNavItems: NavItem[] = navGroups.flatMap((g) => g.items);

export const adminNavItem: NavItem = {
  href: "/admin",
  label: "Platform Admin",
  icon: ShieldAlert,
  description: "Tenant & connector oversight",
};
