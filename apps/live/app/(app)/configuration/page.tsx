"use client";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlugZap, Settings } from "lucide-react";

const INFRA_OPTIONS = [
  { id: "cloudflare", label: "Cloudflare", description: "Workers, D1, KV, R2, AI Gateway" },
  { id: "aws", label: "AWS", description: "Lambda, DynamoDB, S3, Bedrock" },
  { id: "gcp", label: "GCP", description: "Cloud Run, Firestore, GCS, Vertex" },
  { id: "azure", label: "Azure", description: "Container Apps, Cosmos, Blob, OpenAI" },
] as const;

const DEFAULT_CAPABILITIES = {
  memory: true,
  continuity: true,
  governance: true,
  twin: true,
  marketplace: false,
};

const INSTALLED_INTEGRATIONS = [
  {
    id: "upstash",
    name: "Upstash",
    category: "Storage",
    source: "Billed via Vercel",
    updated: "Jul 6",
  },
  {
    id: "deep-infra",
    name: "Deep Infra",
    category: "AI",
    source: "Billed via Vercel",
    updated: "Jul 3",
  },
  { id: "xai", name: "xAI", category: "AI", source: "Billed via Vercel", updated: "Jul 3" },
  {
    id: "supabase",
    name: "Supabase",
    category: "Authentication",
    source: "Billed via Vercel",
    updated: "Jul 3",
  },
  {
    id: "neon-vercel",
    name: "Neon",
    category: "Authentication",
    source: "Billed via Vercel",
    updated: "Jul 3",
  },
  { id: "fal", name: "fal", category: "AI", source: "Billed via Vercel", updated: "Jul 1" },
  {
    id: "resend",
    name: "Resend",
    category: "Messaging",
    source: "Billed via Vercel",
    updated: "Jul 1",
  },
  {
    id: "browserbase",
    name: "Browserbase",
    category: "Agents",
    source: "Billed via Vercel",
    updated: "Jul 1",
  },
  {
    id: "descope",
    name: "Descope",
    category: "Agents",
    source: "Billed via Vercel",
    updated: "Jul 1",
  },
  { id: "stripe", name: "Stripe", category: "Payments", source: "Direct", updated: "Jun 30" },
  {
    id: "cubic",
    name: "cubic",
    category: "Agents",
    source: "Billed via Vercel",
    updated: "Jun 30",
  },
  {
    id: "auth0",
    name: "Auth0",
    category: "Authentication",
    source: "Billed via Vercel",
    updated: "Jun 30",
  },
  {
    id: "descope",
    name: "Descope",
    category: "Authentication",
    source: "Billed via Vercel",
    updated: "Jul 12",
  },
  {
    id: "kernel",
    name: "KERNEL",
    category: "Agents",
    source: "Billed via Vercel",
    updated: "Jun 19",
  },
  {
    id: "redis",
    name: "Redis",
    category: "Storage",
    source: "Billed via Vercel",
    updated: "Jun 19",
  },
  {
    id: "neon-direct",
    name: "Neon",
    category: "Authentication",
    source: "Direct",
    updated: "Dec 15, 2025",
  },
  { id: "groq", name: "Groq", category: "AI", source: "Billed via Vercel", updated: "Jun 3" },
] as const;

export default function ConfigurationPage() {
  const [infra, setInfra] = useState("cloudflare");
  const [capabilities, setCapabilities] = useState(DEFAULT_CAPABILITIES);
  const [integrationQuery, setIntegrationQuery] = useState("");
  const [enabledIntegrations, setEnabledIntegrations] = useState<Set<string>>(
    () => new Set(INSTALLED_INTEGRATIONS.map((integration) => integration.id))
  );
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const visibleIntegrations = INSTALLED_INTEGRATIONS.filter((integration) =>
    `${integration.name} ${integration.category}`
      .toLowerCase()
      .includes(integrationQuery.toLowerCase())
  );

  const handleSave = async () => {
    setStatus("saving");
    await new Promise((resolve) => setTimeout(resolve, 700));
    setStatus("saved");
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Configuration Manager</h1>
        <p className="text-muted-foreground">
          Define infrastructure defaults and capability contracts for this workspace.
        </p>
      </div>
      <Tabs defaultValue="infrastructure" className="space-y-4">
        <TabsList>
          <TabsTrigger value="infrastructure">Infrastructure</TabsTrigger>
          <TabsTrigger value="capabilities">Capabilities</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="workspace">Workspace</TabsTrigger>
        </TabsList>
        <TabsContent value="infrastructure" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" /> Infrastructure Provider
              </CardTitle>
              <CardDescription>Select the runtime substrate and regional behavior.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              {INFRA_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setInfra(option.id)}
                  className={`rounded-xl border p-4 text-left transition-colors ${infra === option.id ? "border-brand bg-brand/5" : "border-border hover:border-muted-foreground"}`}
                >
                  <div className="font-semibold">{option.label}</div>
                  <div className="text-sm text-muted-foreground">{option.description}</div>
                  <div className="mt-3">
                    <Badge variant={infra === option.id ? "default" : "outline"}>
                      {infra === option.id ? "Selected" : "Available"}
                    </Badge>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="capabilities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Capability Contracts</CardTitle>
              <CardDescription>Enable or disable contracts for this workspace.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {Object.entries(capabilities).map(([key, enabled]) => (
                <div key={key} className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <div className="font-medium capitalize">
                      {key.replace(/([A-Z])/g, " $1").trim()}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Capability contract: /api/platform/v1/{key}
                    </div>
                  </div>
                  <Button
                    variant={enabled ? "default" : "outline"}
                    aria-pressed={enabled}
                    onClick={() => setCapabilities((prev) => ({ ...prev, [key]: !prev[key] }))}
                  >
                    {enabled ? "Enabled" : "Disabled"}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="integrations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PlugZap className="h-5 w-5" /> Installed Integrations
              </CardTitle>
              <CardDescription>
                Choose which installed services are included in this workspace experience. Provider
                setup, credentials, and execution remain behind platform contracts.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Input
                  className="sm:max-w-sm"
                  placeholder="Filter installed integrations..."
                  value={integrationQuery}
                  onChange={(event) => setIntegrationQuery(event.target.value)}
                />
                <Badge variant="secondary">{enabledIntegrations.size} included</Badge>
              </div>
              <div className="grid gap-3 lg:grid-cols-2">
                {visibleIntegrations.map((integration) => {
                  const isEnabled = enabledIntegrations.has(integration.id);

                  return (
                    <div
                      key={integration.id}
                      className="flex items-center justify-between gap-4 rounded-xl border p-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{integration.name}</span>
                          <Badge variant="secondary">{integration.category}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {integration.source} · Updated {integration.updated}
                        </p>
                      </div>
                      <Button
                        variant={isEnabled ? "default" : "outline"}
                        aria-pressed={isEnabled}
                        onClick={() =>
                          setEnabledIntegrations((current) => {
                            const next = new Set(current);

                            if (next.has(integration.id)) {
                              next.delete(integration.id);
                            } else {
                              next.add(integration.id);
                            }

                            return next;
                          })
                        }
                      >
                        {isEnabled ? "Included" : "Include"}
                      </Button>
                    </div>
                  );
                })}
              </div>
              {visibleIntegrations.length === 0 && (
                <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                  No installed integrations match that filter.
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="workspace" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Workspace Defaults</CardTitle>
              <CardDescription>Branding, defaults, and localization preferences.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="text-sm font-medium">Display Name</div>
                <input
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                  defaultValue="IntegrateWise Workspace"
                />
              </div>
              <div className="space-y-2">
                <div className="text-sm font-medium">Locale</div>
                <select className="w-full rounded-md border bg-background px-3 py-2 text-sm">
                  <option>en-US</option>
                  <option>en-IN</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={status === "saving"}>
          {status === "saving" ? "Saving..." : "Save Configuration"}
        </Button>
        {status === "saved" && <Badge variant="outline">Saved</Badge>}
      </div>
    </div>
  );
}
