import type { EcosystemSection, EcosystemNavItem } from "./types"

export const ECOSYSTEM_SECTIONS: Record<string, EcosystemSection> = {
  personal: {
    id: "personal",
    label: "Personal",
    basePath: "/home",
    showSidebar: true,
  },
  business: {
    id: "business",
    label: "Business",
    basePath: "/metrics",
    showSidebar: true,
  },
  cs: {
    id: "cs",
    label: "Customer Success",
    basePath: "/accounts",
    showSidebar: true,
  },
  workspace: {
    id: "workspace",
    label: "Workspace",
    basePath: "/workspace",
    showSidebar: true,
  },
  ops: {
    id: "ops",
    label: "Operations",
    basePath: "/ops",
    showSidebar: true,
  },
  docs: {
    id: "docs",
    label: "Docs",
    basePath: "/docs",
    showSidebar: false,
  },
  chat: {
    id: "chat",
    label: "Chat",
    basePath: "/chat",
    showSidebar: false,
  },
  app: {
    id: "app",
    label: "App",
    basePath: "/dashboard",
    showSidebar: true,
  },
}

export const ECOSYSTEM_NAV_ITEMS: EcosystemNavItem[] = [
  { label: "Workspace", href: "/workspace" },
  { label: "Governance", href: "/ops/governance" },
  { label: "Release Control", href: "/ops/release-control" },
  { label: "Data Sources", href: "/ops/data-sources" },
  { label: "Data Flow", href: "/ops/data-flow" },
  { label: "Docs", href: "/docs" },
  { label: "Chat", href: "/chat" },
]
