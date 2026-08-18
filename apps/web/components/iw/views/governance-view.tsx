"use client";

import {
  Brain,
  Check,
  Clock,
  Database,
  Eye,
  GitBranch,
  Globe,
  Landmark,
  Lock,
  MessageSquare,
  Shield,
  ShieldAlert,
  Sparkles,
  Workflow,
  X,
  Bot,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, Stat, StatRow, DataTable } from "@/components/iw/primitives";

export function RealGovernanceView() {
  return (
    <>
      <PageHeader
        title="Governance & Memory"
        description="Policies, authorities, and memory promotion control. Enforcing the AI isolation law across the platform."
      />

      <Tabs defaultValue="memory" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="memory">Memory Promotion Queue</TabsTrigger>
          <TabsTrigger value="policies">Platform Policies</TabsTrigger>
          <TabsTrigger value="audit">Action Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent value="memory" className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Pending Promotion to Fortress Spine</h3>
            <Badge
              variant="outline"
              className="px-3 py-1 font-normal bg-amber-500/10 text-amber-600 border-amber-500/20"
            >
              <ShieldAlert className="h-4 w-4 mr-2" />2 Pending Review
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <PromotionCard
              title="Q2 Connector Engagement & Growth Levers"
              description="Strategic framework derived from a Brainstorming Session. Proposes 3 actionable growth levers for H2 based on drop-off in enterprise engagement."
              source="Personal Brainstorming: Dev Patel"
              targetScope="Organizational Memory"
              time="2 hours ago"
              impact="Extracts 3 key insights into the Fortress Spine knowledge base, making them available to all Co-workers in SalesOps and RevOps."
            />
            <PromotionCard
              title="Support Ticket Friction Analysis"
              description="Pattern analysis of 40 recent support tickets. Identified 5 recurring themes regarding the onboarding flow."
              source="Triage Chat: Support Hub"
              targetScope="Agent Memory (Support)"
              time="Yesterday"
              impact="Updates the Triage Support Agent's base instructions to automatically flag these 5 themes in incoming tickets."
            />
          </div>

          <h3 className="text-lg font-medium mt-8">Recently Promoted</h3>
          <div className="grid grid-cols-1 gap-4 opacity-75">
            <PromotionCard
              title="Canonical Documentation Register Strategy"
              description="Agreed format and structure for maintaining the canonical docs."
              source="Personal Brainstorming: Priya Sharma"
              targetScope="Organizational Memory"
              time="Jul 12"
              impact="Created 1 standard operating procedure in the Spine."
              status="approved"
            />
          </div>
        </TabsContent>

        <TabsContent value="policies" className="space-y-6">
          <StatRow>
            <Stat label="Active Policies" value="24" hint="3 domains" />
            <Stat label="Auto-Approved (30d)" value="3,412" hint="within policy bounds" />
            <Stat label="Human Reviews (30d)" value="186" hint="avg 2.1h to decision" />
            <Stat label="Policy Violations" value="0" hint="blocked before execution" />
          </StatRow>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Frozen Architectural Laws</CardTitle>
                <CardDescription>Cannot be modified without council approval</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {[
                  "No AI runtime may connect directly to the canonical database.",
                  "All credentials are temporary, in-memory, and destroyed after use.",
                  "Memory promotion to Organization scope requires governance review.",
                  "Destructive capabilities always require human approval.",
                ].map((law, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 rounded-md border px-3 py-2.5 bg-muted/20"
                  >
                    <Landmark className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <p className="text-sm leading-relaxed">{law}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Memory Hierarchy & Access</CardTitle>
                <CardDescription>How context flows through the platform</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3 rounded-md border border-primary/20 bg-primary/5 px-3 py-2.5">
                  <Globe className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div>
                    <div className="text-sm font-medium">Organizational Memory</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Stored in Fortress Spine. Available to all authorized Twins. Requires HITL
                      promotion.
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-md border px-3 py-2.5">
                  <Bot className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium">Agent Memory</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Stored in Spine Cache. Defines operational behaviors for specific agents (e.g.
                      Triage).
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-md border px-3 py-2.5">
                  <User className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium">User Memory</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Local to the individual's Brainstorming and Workspace layers. Not globally
                      accessible.
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Governed Actions</CardTitle>
              <CardDescription>
                A trace of all operations requiring human approval or policy validation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                caption="Audit trail"
                columns={[
                  { key: "time", label: "Time" },
                  { key: "actor", label: "Actor" },
                  { key: "target", label: "Target" },
                  { key: "action", label: "Action" },
                  { key: "status", label: "Status" },
                  { key: "approver", label: "Approver" },
                ]}
                rows={[
                  {
                    time: "10 mins ago",
                    actor: "Dev Patel (Human)",
                    target: "Tenant #4092 Integration",
                    action: "API Config Patch (Write)",
                    status: "Approved",
                    approver: "Self",
                  },
                  {
                    time: "1 hour ago",
                    actor: "Acme Corp Twin",
                    target: "Acme Corp Mitigation Plan",
                    action: "Document Creation",
                    status: "Approved",
                    approver: "Priya Sharma",
                  },
                  {
                    time: "3 hours ago",
                    actor: "Salesforce Connector",
                    target: "Account Success Sync",
                    action: "Continuous Data Stream",
                    status: "Approved",
                    approver: "Dev Patel",
                  },
                  {
                    time: "Yesterday",
                    actor: "Priya Sharma (Twin)",
                    target: "Knowledge Base",
                    action: "Memory Promotion",
                    status: "Approved",
                    approver: "Governance Council",
                  },
                  {
                    time: "2 days ago",
                    actor: "Triage Agent",
                    target: "Fortress Spine DB",
                    action: "Direct Mutation Attempt",
                    status: "Blocked",
                    approver: "System (Policy)",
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

function PromotionCard({
  title,
  description,
  source,
  targetScope,
  time,
  impact,
  status = "pending",
}: {
  title: string;
  description: string;
  source: string;
  targetScope: string;
  time: string;
  impact: string;
  status?: "pending" | "approved";
}) {
  return (
    <Card
      className={`overflow-hidden ${status === "approved" ? "border-green-500/20" : "border-muted-foreground/20"}`}
    >
      <div className="flex flex-col sm:flex-row border-b border-muted-foreground/10">
        <div className="flex-1 p-5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5 font-medium">
                <Brain className="h-4 w-4" />
                Memory Extraction
              </span>
              <span>•</span>
              <span>{time}</span>
            </div>
            {status === "pending" ? (
              <Badge
                variant="outline"
                className="font-medium border-amber-500/50 text-amber-600 bg-amber-500/10"
              >
                PENDING REVIEW
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="font-medium border-green-500/50 text-green-600 bg-green-500/10"
              >
                PROMOTED
              </Badge>
            )}
          </div>

          <h3 className="text-lg font-semibold mb-2">{title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">{description}</p>

          <div className="flex items-start gap-2 bg-muted/30 p-3 rounded-md border border-muted-foreground/10">
            <Database className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div>
              <div className="text-xs font-semibold">Promotion Impact: {targetScope}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{impact}</div>
            </div>
          </div>
        </div>

        <div className="bg-muted/10 p-5 sm:w-64 border-t sm:border-t-0 sm:border-l border-muted-foreground/10 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Source Session</div>
              <div className="text-sm font-medium flex items-center gap-1">{source}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Target Scope</div>
              <div className="text-sm font-medium flex items-center gap-2">
                <Badge variant="secondary" className="px-1.5 py-0">
                  {targetScope}
                </Badge>
              </div>
            </div>
          </div>

          {status === "pending" && (
            <div className="space-y-2 mt-6">
              <Button className="w-full justify-start bg-green-600 hover:bg-green-700 text-white border-transparent">
                <Check className="h-4 w-4 mr-2" />
                Approve Promotion
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
              >
                <X className="h-4 w-4 mr-2" />
                Reject
              </Button>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
