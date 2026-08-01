import React from "react";

export interface PlatformModule {
  id: string;
  title: string;
  icon: string;
  workRoute: string;
  personalRoute: string;
  loader: () => Promise<{ default: React.ComponentType<any> }>;
  placeholderView?: string;
}

export const PLATFORM_MODULES_REGISTRY: PlatformModule[] = [
  {
    id: "continuity",
    title: "Continuity",
    icon: "Brain",
    workRoute: "/work/continuity",
    personalRoute: "/personal/continuity",
    loader: () =>
      import("@/components/layers/l4-memory-hub").then((m) => ({
        default: m.L4MemoryHub,
      })),
  },
  {
    id: "governance",
    title: "Governance",
    icon: "Shield",
    workRoute: "/work/governance",
    personalRoute: "/personal/governance",
    loader: () =>
      import("@/components/layers/l7-governance-workbench").then((m) => ({
        default: m.L7GovernanceWorkbench,
      })),
  },
  {
    id: "integrations",
    title: "Integrations",
    icon: "Plug",
    workRoute: "/work/integrations",
    personalRoute: "/personal/integrations",
    loader: () =>
      import("@/components/l1/domains/bizops/integrations-view").then((m) => ({
        default: m.IntegrationHub,
      })),
  },
  {
    id: "configuration",
    title: "Configuration",
    icon: "Settings",
    workRoute: "/work/configuration",
    personalRoute: "/personal/configuration",
    loader: () =>
      import("@/components/l1/admin/config-manager").then((m) => {
        const ConfigurationManagerWrapper = () => {
          const sections: import("@/components/l1/admin/config-manager").ConfigSection[] = [
            "providers",
            "tenant",
            "workbench",
            "twin",
            "memory",
            "notifications",
            "retention",
          ];
          return (
            <div className="h-full overflow-y-auto bg-background p-6">
              <m.ConfigurationManager
                sections={sections}
                onSave={(sec, items) => console.log("Save", sec, items)}
                onReset={(sec) => console.log("Reset", sec)}
              />
            </div>
          );
        };
        return { default: ConfigurationManagerWrapper };
      }),
  },
  {
    id: "activation",
    title: "Activation",
    icon: "Zap",
    workRoute: "/work/activation",
    personalRoute: "/personal/activation",
    loader: () =>
      import("@/components/l1/placeholder-view").then((m) => ({
        default: () =>
          React.createElement(m.PlaceholderView, { module: "activation", view: "activation" }),
      })),
    placeholderView: "activation",
  },
  {
    id: "marketplace",
    title: "Marketplace",
    icon: "ShoppingCart",
    workRoute: "/work/marketplace",
    personalRoute: "/personal/marketplace",
    loader: () =>
      import("@/components/l1/views/marketplace-module").then((m) => ({
        default: m.MarketplaceModule,
      })),
  },
  {
    id: "spine-explorer",
    title: "Spine Explorer",
    icon: "Activity",
    workRoute: "/work/spine-explorer",
    personalRoute: "/personal/spine-explorer",
    loader: () =>
      import("@/components/l1/placeholder-view").then((m) => ({
        default: () =>
          React.createElement(m.PlaceholderView, {
            module: "spine-explorer",
            view: "spine-explorer",
          }),
      })),
    placeholderView: "spine-explorer",
  },
  {
    id: "settings",
    title: "Settings",
    icon: "Settings",
    workRoute: "/work/settings",
    personalRoute: "/personal/settings",
    loader: () =>
      import("@/components/l1/workspace/settings-view").then((m) => ({
        default: m.SettingsView,
      })),
  },
];
