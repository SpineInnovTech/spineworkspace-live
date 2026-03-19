/**
 * Product-Client Intelligence View
 * TAM lens over the shared Account Success schema.
 */
import { Activity, AlertTriangle, Layers, Link2, ServerCog, Sparkles } from "lucide-react";
import { Card, CardContent } from "../../../ui/card";
import { Badge } from "../../../ui/badge";
import { Skeleton } from "../../../ui/skeleton";
import { useSuccessTAMPage } from "../../../../hooks/use-cs-data";
import {
  coverageLabel,
  formatCompactNumber,
  getSection,
  getSectionObject,
  IntegrationsSyncHealthSectionData,
  TechnicalAssetProjection,
  UsageAdoptionSectionData,
  UsageMetricProjection,
} from "../success-projection-utils";

function toneForHealth(value?: string) {
  const status = String(value || "").toLowerCase();
  if (status.includes("healthy") || status.includes("good")) return "text-green-600 bg-green-50";
  if (status.includes("risk") || status.includes("warn")) return "text-amber-600 bg-amber-50";
  if (status.includes("critical") || status.includes("error")) return "text-red-600 bg-red-50";
  return "text-slate-600 bg-slate-50";
}

function MetricList({ title, items }: { title: string; items: UsageMetricProjection[] }) {
  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          <h3 className="font-semibold">{title}</h3>
        </div>
        <div className="space-y-2">
          {items.length ? (
            items.map((metric) => (
              <div key={metric.id} className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{metric.metricName}</p>
                    <p className="text-xs text-muted-foreground">
                      Source: {metric.source || "spine"}
                    </p>
                  </div>
                  <Badge variant="outline" className={toneForHealth(metric.healthStatus)}>
                    {metric.healthStatus}
                  </Badge>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Current: {formatCompactNumber(metric.currentValue)}</span>
                  <span>Target: {formatCompactNumber(metric.targetValue)}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              No metrics available yet.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function AssetList({ items }: { items: TechnicalAssetProjection[] }) {
  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <ServerCog className="w-4 h-4 text-primary" />
          <h3 className="font-semibold">Technical Assets</h3>
        </div>
        <div className="space-y-2">
          {items.length ? (
            items.map((asset) => (
              <div key={asset.id} className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{asset.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {asset.type} · {asset.ownerTeam || "Unknown owner"}
                    </p>
                  </div>
                  <Badge variant="outline" className={toneForHealth(asset.healthStatus)}>
                    {asset.healthStatus}
                  </Badge>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              No technical assets discovered yet.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function ProductClientView() {
  const usageQuery = useSuccessTAMPage("usage_adoption");
  const integrationsQuery = useSuccessTAMPage("integrations_sync_health");
  const error = usageQuery.error || integrationsQuery.error;
  const isLoading = [usageQuery, integrationsQuery].some((query) => query.isLoading && !query.data);

  const metricsSection = getSection<UsageAdoptionSectionData>(usageQuery.data, "metrics");
  const metrics = getSectionObject<UsageAdoptionSectionData>(usageQuery.data, "metrics") || {
    usage: [],
    environment: [],
    technicalAssets: [],
  };
  const integrationsSection = getSection<IntegrationsSyncHealthSectionData>(
    integrationsQuery.data,
    "integrations"
  );
  const integrationHealth = getSectionObject<IntegrationsSyncHealthSectionData>(
    integrationsQuery.data,
    "integrations"
  ) || {
    integrations: [],
    syncs: [],
    connectorCoverage: {},
  };

  const healthyMetrics = [...metrics.usage, ...metrics.environment].filter((metric) =>
    String(metric.healthStatus || "")
      .toLowerCase()
      .includes("healthy")
  ).length;
  const degradedAssets = metrics.technicalAssets.filter((asset) =>
    ["warning", "risk", "critical", "error"].some((token) =>
      String(asset.healthStatus || "")
        .toLowerCase()
        .includes(token)
    )
  ).length;
  const connectedFactFamilies = Object.entries(integrationHealth.connectorCoverage || {}).filter(
    ([, providers]) => Array.isArray(providers) && providers.length > 0
  );

  if (error) {
    return (
      <div className="h-full overflow-auto p-4 flex items-center justify-center">
        <div className="text-center space-y-2">
          <AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
          <h3 className="font-semibold">Failed to load product intelligence</h3>
          <p className="text-sm text-muted-foreground">
            {error instanceof Error ? error.message : "Unknown error"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-4 sm:p-6 space-y-6">
      <div>
        <h1 className="text-xl text-foreground flex items-center gap-2" style={{ fontWeight: 700 }}>
          <Sparkles className="w-5 h-5 text-blue-500" /> Product-Client Intelligence
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          TAM lens over usage, environment health, technical assets, and connector coverage ·{" "}
          {coverageLabel(metricsSection)}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {
            label: "Usage Metrics",
            value: metrics.usage.length,
            sub: coverageLabel(metricsSection),
            icon: <Activity className="w-4 h-4" />,
          },
          {
            label: "Healthy Signals",
            value: healthyMetrics,
            sub: `${metrics.usage.length + metrics.environment.length} total`,
            icon: <Layers className="w-4 h-4" />,
          },
          {
            label: "Technical Assets",
            value: metrics.technicalAssets.length,
            sub: degradedAssets > 0 ? `${degradedAssets} need review` : "All stable",
            icon: <ServerCog className="w-4 h-4" />,
          },
          {
            label: "Connected Families",
            value: connectedFactFamilies.length,
            sub: coverageLabel(integrationsSection),
            icon: <Link2 className="w-4 h-4" />,
          },
        ].map((card) => (
          <Card key={card.label}>
            <CardContent className="p-4">
              {isLoading ? (
                <>
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-7 w-12 mb-2" />
                  <Skeleton className="h-3 w-28" />
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    {card.icon}
                    <span className="text-sm">{card.label}</span>
                  </div>
                  <p className="text-2xl font-bold mt-2">{formatCompactNumber(card.value)}</p>
                  <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 space-y-4">
          <MetricList title="Usage & Adoption Signals" items={metrics.usage.slice(0, 8)} />
          <MetricList title="Environment Health" items={metrics.environment.slice(0, 8)} />
        </div>
        <div className="space-y-4">
          <AssetList items={metrics.technicalAssets.slice(0, 8)} />
          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-primary" />
                <h3 className="font-semibold">Connector Coverage</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {connectedFactFamilies.length ? (
                  connectedFactFamilies.map(([family, providers]) => (
                    <div key={family} className="rounded-lg border border-border px-3 py-2">
                      <p className="text-xs font-medium">{family.replace(/_/g, " ")}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {(providers || []).join(", ")}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                    Connector capability coverage will appear as sources connect.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
