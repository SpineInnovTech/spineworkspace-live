"use client";

import { useEffect, useMemo, useState } from "react";
import type { ComposioToolkit } from "@spineworkspace/connectors/composio-toolkits";
import { appItems, type CanonicalConnector } from "@/lib/catalog/catalog-items";
import { CatalogBrowser } from "./catalog-browser";

/**
 * Every app a person can work with: Spine's connectors first, then the provisioned Composio
 * toolkits. The Composio list is large, so it loads after the Spine connectors render.
 */
export function AppCatalog({ connectors, canConnect }: { connectors: readonly CanonicalConnector[]; canConnect: boolean }) {
  const [toolkits, setToolkits] = useState<readonly ComposioToolkit[]>([]);
  useEffect(() => {
    let live = true;
    void import("@spineworkspace/connectors/composio-toolkits").then((module) => {
      if (live) setToolkits(module.COMPOSIO_TOOLKITS);
    });
    return () => {
      live = false;
    };
  }, []);
  const items = useMemo(() => appItems(connectors, toolkits).map((item) =>
    !canConnect && item.action?.href.startsWith("/integrate?view=apps&app=") ? { ...item, action: undefined } : item
  ), [canConnect, connectors, toolkits]);
  return <CatalogBrowser items={items} noun="apps" placeholder="Search apps, e.g. Salesforce, Gmail, Jira" />;
}
