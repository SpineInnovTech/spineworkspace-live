"use client";

import {
  Brain,
  BrainCog,
  CheckCircle2,
  Clock,
  Code,
  Gauge,
  Globe,
  Layers,
  LayoutTemplate,
  Lock,
  MessageSquare,
  Shield,
  ShieldAlert,
  Sparkles,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, DataTable, Stat, StatRow } from "@/components/iw/primitives";

export function RealAiModelsView() {
  return (
    <>
      <PageHeader
        title="AI Models & Intelligence"
        description="Model routing, reasoning tiers, and latency governance via the AI Gateway."
        actions={
          <Button variant="outline">
            <Sparkles className="size-4 mr-2" />
            Connect Custom Model
          </Button>
        }
      />

      <StatRow>
        <Stat label="Active Models" value="6" hint="3 providers" />
        <Stat label="Total Tokens (30d)" value="349M" hint="across all tiers" />
        <Stat label="Avg Latency" value="1.2s" hint="for standard prompts" />
        <Stat label="Gateway Cache Hit" value="41%" hint="saves $120/mo" />
      </StatRow>

      <Tabs defaultValue="registry" className="w-full mt-6">
        <TabsList className="mb-4">
          <TabsTrigger value="registry">Model Registry</TabsTrigger>
          <TabsTrigger value="routing">Routing & Fallbacks</TabsTrigger>
          <TabsTrigger value="gateway">AI Gateway Metrics</TabsTrigger>
        </TabsList>

        <TabsContent value="registry" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ModelCard
              name="Reasoning • Frontier"
              provider="Anthropic Claude 3.5 Sonnet"
              role="Twin Planning, Governance Analysis, Complex Proposals"
              status="active"
              latency="~2.4s"
              context="200K"
            />
            <ModelCard
              name="General • Fast"
              provider="OpenAI GPT-4o Mini"
              role="Summaries, Drafts, Triage Routing, Simple Extraction"
              status="active"
              latency="~0.6s"
              context="128K"
            />
            <ModelCard
              name="Embeddings • Semantic"
              provider="OpenAI text-embedding-3-small"
              role="Semantic Index, Memory Retrieval, Vector Search"
              status="active"
              latency="~150ms"
              context="8K"
            />
            <ModelCard
              name="Vision • Analysis"
              provider="OpenAI GPT-4o"
              role="Artifact extraction, Screen understanding"
              status="standby"
              latency="~3.1s"
              context="128K"
            />
            <ModelCard
              name="Code • Specialist"
              provider="DeepSeek Coder V2"
              role="Custom capability generation, regex building"
              status="testing"
              latency="~1.8s"
              context="64K"
            />
          </div>
        </TabsContent>

        <TabsContent value="routing" className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Routing Policies</CardTitle>
                <CardDescription>Rules evaluated at the gateway level.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {[
                  { label: "Prefer fast model for sub-2K token tasks", on: true },
                  { label: "Escalate to frontier model on low confidence", on: true },
                  { label: "Allow provider fallback on rate limits", on: true },
                  { label: "Log all prompts to secure audit store", on: true },
                  { label: "Enforce DLP mask before hitting public models", on: true },
                ].map((rule, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 rounded-md border border-border/50 bg-muted/20 px-4 py-3"
                  >
                    <span className="text-sm font-medium text-foreground">{rule.label}</span>
                    <Switch defaultChecked={rule.on} aria-label={rule.label} />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Capability Access Matrix</CardTitle>
                <CardDescription>Which models can trigger MCPs</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start justify-between border-b pb-3">
                    <div>
                      <div className="text-sm font-medium">Read-Only Tools</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Spine Cache Search, Telemetry
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-primary/5">
                      All Models
                    </Badge>
                  </div>
                  <div className="flex items-start justify-between border-b pb-3">
                    <div>
                      <div className="text-sm font-medium">Proposal Drafting</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Documents, Mitigation Plans
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-primary/5">
                      Frontier & Fast
                    </Badge>
                  </div>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-sm font-medium text-amber-600">
                        Action Execution (Proposals)
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Config patches, state mutations
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className="bg-amber-500/10 text-amber-600 border-amber-500/20"
                    >
                      Frontier Only
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="gateway" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Model Utilization (30d)</CardTitle>
              <CardDescription>Token volume and cost across the active fleet.</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                caption="Usage by Model"
                columns={[
                  { key: "tier", label: "Model Tier" },
                  { key: "promptTokens", label: "Prompt Tokens" },
                  { key: "completionTokens", label: "Completion Tokens" },
                  { key: "requests", label: "Requests" },
                  { key: "cost", label: "Cost" },
                ]}
                rows={[
                  {
                    tier: "Reasoning • Frontier",
                    promptTokens: "24.1M",
                    completionTokens: "6.8M",
                    requests: "14,203",
                    cost: "$412.50",
                  },
                  {
                    tier: "General • Fast",
                    promptTokens: "180.5M",
                    completionTokens: "31.5M",
                    requests: "142,801",
                    cost: "$186.20",
                  },
                  {
                    tier: "Embeddings • Semantic",
                    promptTokens: "890.1M",
                    completionTokens: "-",
                    requests: "284,110",
                    cost: "$74.10",
                  },
                  {
                    tier: "Vision • Analysis",
                    promptTokens: "4.2M",
                    completionTokens: "0.8M",
                    requests: "1,402",
                    cost: "$38.40",
                  },
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}

function ModelCard({
  name,
  provider,
  role,
  status,
  latency,
  context,
}: {
  name: string;
  provider: string;
  role: string;
  status: "active" | "standby" | "testing";
  latency: string;
  context: string;
}) {
  return (
    <Card
      className={`overflow-hidden border-border/50 shadow-sm ${status === "active" ? "bg-card" : "bg-muted/10"}`}
    >
      <div className="p-5 flex flex-col h-full">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-md ${status === "active" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
            >
              <BrainCog className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-base">{name}</h3>
              <p className="text-xs text-muted-foreground font-mono">{provider}</p>
            </div>
          </div>
          <Badge
            variant="outline"
            className={`uppercase tracking-wider text-[10px] font-bold ${
              status === "active"
                ? "bg-green-500/10 text-green-600 border-green-500/20"
                : status === "standby"
                  ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                  : "bg-blue-500/10 text-blue-600 border-blue-500/20"
            }`}
          >
            {status}
          </Badge>
        </div>

        <div className="flex-1 mb-4">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1.5">
            Assigned Role
          </div>
          <p className="text-sm font-medium leading-snug">{role}</p>
        </div>

        <div className="flex items-center gap-4 pt-4 border-t border-border/50">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Gauge className="h-3.5 w-3.5" />
            <span className="font-medium">{latency}</span> latency
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Layers className="h-3.5 w-3.5" />
            <span className="font-medium">{context}</span> window
          </div>
        </div>
      </div>
    </Card>
  );
}
