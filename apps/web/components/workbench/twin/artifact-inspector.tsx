"use client";

/**
 * Artifact Inspector
 *
 * Inspects versioned proposals and output artifacts produced by specialized background agents
 * (e.g. Schema Agent proposal, Mapping Agent proposal, Document revisions).
 */

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { FileText, ShieldCheck, CheckCircle2, GitBranch, ArrowRight } from "lucide-react";
import type { AgentArtifactProposal } from "@spineworkspace/contracts";

export interface ArtifactInspectorProps {
  artifacts?: AgentArtifactProposal[];
  className?: string;
}

const DEFAULT_ARTIFACTS: AgentArtifactProposal[] = [
  {
    artifactId: "art-schema-acme-01",
    workId: "work-renewal-2026",
    producerAgentRole: "spine_schema_agent",
    artifactType: "schema_proposal",
    title: "BridgeKey Foreign Key Mapping: spine.account ↔ legal.clause",
    version: 1,
    contentSummary: "Normalized BridgeKey mapping linking Clause 14.2 residency constraint to Account Acme Corp.",
    validationStatus: "validated_by_evaluator",
    promotionStatus: "promoted",
    promotedToRegistry: true,
    createdAt: "12m ago",
  },
  {
    artifactId: "art-plan-renewal-02",
    workId: "work-renewal-2026",
    producerAgentRole: "domain_specialist_agent",
    artifactType: "intervention_plan",
    title: "24-Month Renewal Addendum Proposal",
    version: 2,
    contentSummary: "Drafted $1.25M ARR renewal terms with dedicated eu-central-1 instance reservation.",
    validationStatus: "validated_by_evaluator",
    promotionStatus: "staged",
    promotedToRegistry: false,
    createdAt: "5m ago",
  },
];

export function ArtifactInspector({
  artifacts = DEFAULT_ARTIFACTS,
  className,
}: ArtifactInspectorProps) {
  return (
    <div className={cn("space-y-4", className)} data-testid="artifact-inspector">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-indigo-500" />
          <h3 className="text-sm font-bold text-foreground">Multi-Agent Artifacts</h3>
        </div>
        <span className="text-xs text-muted-foreground">{artifacts.length} Versioned Artifacts</span>
      </div>

      <div className="space-y-3">
        {artifacts.map((art) => (
          <div
            key={art.artifactId}
            className="rounded-xl border border-border/80 bg-card/60 p-3.5 text-xs space-y-2 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-foreground">{art.title}</span>
                  <Badge variant="outline" className="text-[10px] py-0 px-1 font-mono">
                    v{art.version}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                  <span className="font-mono">@{art.producerAgentRole}</span>
                  <span>•</span>
                  <span>{art.createdAt}</span>
                </div>
              </div>

              <Badge
                variant="secondary"
                className={cn(
                  "text-[10px] capitalize font-medium",
                  art.validationStatus === "validated_by_evaluator" &&
                    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                  art.validationStatus === "unvalidated" &&
                    "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                )}
              >
                {art.validationStatus.replace(/_/g, " ")}
              </Badge>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              {art.contentSummary}
            </p>

            <div className="pt-2 border-t border-border/50 flex items-center justify-between text-[11px]">
              <span className="font-mono text-muted-foreground/80">{art.artifactId}</span>
              {art.promotedToRegistry ? (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                  <CheckCircle2 className="h-3 w-3" /> Promoted to Registry
                </span>
              ) : (
                <span className="text-muted-foreground">Staged Proposal</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
