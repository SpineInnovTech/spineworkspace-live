"use client";

import {
  Check,
  ChevronRight,
  Clock,
  Database,
  Globe,
  Lock,
  MessageSquare,
  Shield,
  ShieldAlert,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PageHeader } from "@/components/iw/primitives";

export function ApprovalsView() {
  return (
    <div className="flex h-[calc(100vh-80px)] w-full flex-col">
      <div className="px-6 py-4 border-b bg-background">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Approvals</h1>
            <p className="text-muted-foreground mt-1">Human-in-the-Loop Governance Queue</p>
          </div>
          <Badge variant="outline" className="px-3 py-1 text-sm font-normal">
            <ShieldAlert className="h-4 w-4 mr-2 text-amber-500" />4 Actions Pending Review
          </Badge>
        </div>
      </div>

      <ScrollArea className="flex-1 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-sm font-medium text-muted-foreground">High Priority</div>

          <ApprovalCard
            title="Config Patch: Update Integration Key"
            description="Proposed by Triage Agent for Tenant #4092. The tenant's API key was rotated automatically but the target system wasn't updated."
            source="Triage Chat: Tenant #4092 Sync Failure"
            type="Mutation"
            severity="high"
            time="12 mins ago"
            impact="Updates credentials in connected external tool via API."
          />

          <ApprovalCard
            title="Draft Mitigation Plan: Acme Corp"
            description="Health score dropped 18 points. Drafted a mitigation plan based on Q2 growth levers and connected usage stats."
            source="Twin: Renewal Risk Detected"
            type="Document"
            severity="medium"
            time="1 hour ago"
            impact="Creates a new document linked to Acme Corp and routes to CSM."
          />

          <div className="text-sm font-medium text-muted-foreground pt-4">Standard Priority</div>

          <ApprovalCard
            title="Promote Brainstorming Session to Spine"
            description="The 'Docs consolidation strategy' session produced a canonical documentation register. Requesting promotion to organizational memory."
            source="Personal: Brainstorming"
            type="Memory"
            severity="low"
            time="3 hours ago"
            impact="Creates 3 new knowledge base articles in the Fortress Spine."
          />

          <ApprovalCard
            title="Activate Salesforce Connector Sync"
            description="Initial configuration complete. Requesting approval to begin bilateral sync for the Account Success domain."
            source="Platform: Integration Manager"
            type="Orchestration"
            severity="medium"
            time="Yesterday"
            impact="Initiates continuous data sync into the Spine Cache."
          />
        </div>
      </ScrollArea>
    </div>
  );
}

function ApprovalCard({
  title,
  description,
  source,
  type,
  severity,
  time,
  impact,
}: {
  title: string;
  description: string;
  source: string;
  type: string;
  severity: "high" | "medium" | "low";
  time: string;
  impact: string;
}) {
  const getIcon = () => {
    switch (type) {
      case "Mutation":
        return <Database className="h-4 w-4" />;
      case "Document":
        return <MessageSquare className="h-4 w-4" />;
      case "Memory":
        return <Sparkles className="h-4 w-4" />;
      case "Orchestration":
        return <Workflow className="h-4 w-4" />;
      default:
        return <Globe className="h-4 w-4" />;
    }
  };

  const getBadgeColor = () => {
    switch (severity) {
      case "high":
        return "border-red-500/50 text-red-600 bg-red-500/10";
      case "medium":
        return "border-amber-500/50 text-amber-600 bg-amber-500/10";
      case "low":
        return "border-green-500/50 text-green-600 bg-green-500/10";
    }
  };

  return (
    <Card className="overflow-hidden border-muted-foreground/20">
      <div className="flex flex-col sm:flex-row border-b border-muted-foreground/10">
        <div className="flex-1 p-5">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5 font-medium">
                {getIcon()}
                {type}
              </span>
              <span>•</span>
              <span>{time}</span>
            </div>
            <Badge variant="outline" className={`font-medium ${getBadgeColor()}`}>
              {severity.toUpperCase()} RISK
            </Badge>
          </div>

          <h3 className="text-lg font-semibold mb-2">{title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">{description}</p>

          <div className="flex items-start gap-2 bg-muted/30 p-3 rounded-md border border-muted-foreground/10">
            <Shield className="h-4 w-4 mt-0.5 text-muted-foreground" />
            <div>
              <div className="text-xs font-semibold">Fortress Spine Impact</div>
              <div className="text-xs text-muted-foreground mt-0.5">{impact}</div>
            </div>
          </div>
        </div>

        <div className="bg-muted/10 p-5 sm:w-64 border-t sm:border-t-0 sm:border-l border-muted-foreground/10 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Source Context</div>
              <div className="text-sm font-medium flex items-center gap-1">
                {source}
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Proposed By</div>
              <div className="text-sm font-medium flex items-center gap-2">
                <Badge variant="secondary" className="px-1.5 py-0">
                  Triage Agent
                </Badge>
              </div>
            </div>
          </div>

          <div className="space-y-2 mt-6">
            <Button className="w-full justify-start bg-green-600 hover:bg-green-700 text-white border-transparent">
              <Check className="h-4 w-4 mr-2" />
              Approve Twin's Action
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
            >
              <X className="h-4 w-4 mr-2" />
              Reject & Modify
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
