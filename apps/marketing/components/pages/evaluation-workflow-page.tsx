import { SolutionStory } from "@/components/solution-story";
import { ROUTE_HERO } from "@/lib/route-content";
import type { SolutionDomain } from "@/components/solution-workbench-preview";
export interface EvaluationWorkflow { domain: Extract<SolutionDomain,"sales"|"finance"|"operations">; steps: {title:string;body:string}[] }
export const EVALUATION_WORKFLOWS: Record<"sales"|"finance"|"operations",EvaluationWorkflow> = {
  "sales": {
    "domain": "sales",
    "steps": [
      {
        "title": "Understand the account",
        "body": "Relate the stakeholders, commitments and delivery context."
      },
      {
        "title": "Prepare the conversation",
        "body": "Draft follow-up options from the permitted evidence."
      },
      {
        "title": "Review the next step",
        "body": "Confirm the owner, commercial scope and required approvals."
      }
    ]
  },
  "finance": {
    "domain": "finance",
    "steps": [
      {
        "title": "Trace the agreement",
        "body": "Connect the financial record to its supporting commitment."
      },
      {
        "title": "Gather the evidence",
        "body": "Bring the relevant records and decision history together."
      },
      {
        "title": "Review authority",
        "body": "Confirm who can authorize the proposed financial operation."
      }
    ]
  },
  "operations": {
    "domain": "operations",
    "steps": [
      {
        "title": "Locate the dependency",
        "body": "See what is blocked and which decision led here."
      },
      {
        "title": "Name the next owner",
        "body": "Prepare a handoff with context and unresolved questions."
      },
      {
        "title": "Close with evidence",
        "body": "Confirm the observable result and retain the checkpoint."
      }
    ]
  }
};
export function EvaluationWorkflowPage({workflow}:{workflow:EvaluationWorkflow}) { return <SolutionStory hero={ROUTE_HERO[`/solutions/${workflow.domain}`]} domain={workflow.domain} steps={workflow.steps} evaluation />; }
