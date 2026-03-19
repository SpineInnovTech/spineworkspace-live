import {
  Activity,
  Blocks,
  BrainCircuit,
  Cable,
  Database,
  FileStack,
  ShieldCheck,
  Users,
} from "lucide-react";

import { Card, CardContent } from "../ui/card";
import { CtaBand, ProofCard, ProofHero, SectionBlock, StepFlow } from "./ProofPageScaffold";

const platformCapabilities = [
  {
    icon: Database,
    title: "The Spine (SSOT)",
    description: "The unified intelligence layer connecting all systems.",
    bullets: [
      "Structured and unstructured data unified",
      "Adaptive schema with source traceability",
      "Real-time sync without forcing migration",
    ],
  },
  {
    icon: Users,
    title: "Entity 360",
    description: "Every account, customer, or business entity in one place.",
    bullets: [
      "CRM, support, product, docs, and conversations stitched together",
      "Full history and relationship context",
      "Every view tied back to underlying source data",
    ],
  },
  {
    icon: Activity,
    title: "Signals and insights",
    description: "Proactive detection across systems instead of reactive reporting after the fact.",
    bullets: [
      "Risk signals and usage changes",
      "SLA breaches and service pressure",
      "Opportunity and expansion detection",
    ],
  },
  {
    icon: BrainCircuit,
    title: "AI that thinks in context",
    description:
      "AI reads across your systems, connects history, and explains why something matters.",
    bullets: [
      "Cross-system reasoning grounded in evidence",
      "Context-rich explanations instead of shallow summaries",
      "Recommendations shaped by business history, not one prompt",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Governed actions",
    description: "AI proposes actions, policies are validated, and humans stay in control.",
    bullets: [
      "Approval required before execution",
      "Policy and permission checks in the loop",
      "Execution tracked with auditability end to end",
    ],
  },
  {
    icon: FileStack,
    title: "Knowledge layer",
    description: "Documents, emails, chats, and operational artifacts become usable evidence.",
    bullets: [
      "Chunked and embedded for retrieval",
      "Linked back to entities and situations",
      "Used for evidence and reasoning, not treated as truth",
    ],
  },
  {
    icon: Cable,
    title: "Real-time sync",
    description: "Fresh context is maintained with event-driven updates and delta sync patterns.",
    bullets: [
      "Event-based refresh instead of stale exports",
      "Delta sync to avoid unnecessary churn",
      "Always-current context for workspace and AI",
    ],
  },
  {
    icon: Blocks,
    title: "Complete visibility and control",
    description:
      "Every module contributes to one operating layer, not a pile of disconnected features.",
    bullets: [
      "Truth, context, intelligence, and execution work together",
      "Teams see one system instead of switching between surfaces",
      "The platform scales with your stack, use cases, and governance model",
    ],
  },
];

const moduleFlow = [
  {
    label: "Truth",
    title: "Anchor entities",
    description:
      "Connect business systems into the Spine so the platform has one governed source of operational truth.",
  },
  {
    label: "Context",
    title: "Attach evidence",
    description:
      "Bring in docs, conversations, and artifacts so AI reasoning has the context that business decisions actually require.",
  },
  {
    label: "Signals",
    title: "Detect change",
    description:
      "Surface meaningful shifts in usage, support, revenue, risk, and execution pressure across the whole stack.",
  },
  {
    label: "Recommendations",
    title: "Propose next action",
    description:
      "Convert connected evidence into explainable recommendations, then route them into governed workflows.",
  },
  {
    label: "Control",
    title: "Approve and execute",
    description:
      "Keep action safe with policy checks, human approval, and tracked execution back into the systems that do the work.",
  },
];

export function PlatformPage() {
  return (
    <>
      <ProofHero
        eyebrow="Platform"
        title="Platform capabilities that turn fragmented systems into one operating layer"
        description="This is the module view of IntegrateWise. It shows what exists in the platform, how the parts fit together, and why the product can move from visibility to governed execution without becoming another silo."
        primaryAction={{ label: "See use cases", to: "/use-cases" }}
        secondaryAction={{ label: "View architecture", to: "/architecture" }}
        stats={[
          {
            label: "Core model",
            value: "Truth + Context + Intelligence",
            detail:
              "A strict separation between what is true, what provides context, and what AI can reason over.",
          },
          {
            label: "Operating stance",
            value: "Human-in-control",
            detail:
              "AI can recommend and prepare action, but execution remains governed and auditable.",
          },
          {
            label: "Adoption path",
            value: "No migration",
            detail:
              "IntegrateWise works with the stack you already have instead of forcing replacement.",
          },
        ]}
      />

      <SectionBlock
        eyebrow="Capabilities"
        title="One system, complete visibility and control"
        description="Each platform capability exists to support the same outcome: better understanding of the business, better recommendations from AI, and safer execution across systems."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {platformCapabilities.map((capability) => (
            <ProofCard key={capability.title} {...capability} />
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        eyebrow="Operating Model"
        title="How the modules work together"
        description="The platform is designed as a connected sequence, not a menu of isolated features. Every capability is there to support the movement from truth to decision to governed action."
      >
        <StepFlow steps={moduleFlow} />
      </SectionBlock>

      <SectionBlock
        eyebrow="Platform Promise"
        title="Built to give teams visibility without surrendering control"
        description="IntegrateWise can go deep on evidence, surface AI recommendations, and still preserve the boundaries that enterprise buyers care about most."
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="border-[#D9E0EC] bg-white">
            <CardContent className="space-y-3 p-7">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#4154A3]">
                For operators
              </p>
              <h3 className="text-2xl font-semibold tracking-tight text-[#1B2544]">
                One place to see what matters
              </h3>
              <p className="text-sm leading-7 text-[#5F6E93]">
                Teams stop rebuilding context across tools and start working from one current view
                of the business.
              </p>
            </CardContent>
          </Card>
          <Card className="border-[#D9E0EC] bg-white">
            <CardContent className="space-y-3 p-7">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#4154A3]">
                For AI trust
              </p>
              <h3 className="text-2xl font-semibold tracking-tight text-[#1B2544]">
                Recommendations with evidence
              </h3>
              <p className="text-sm leading-7 text-[#5F6E93]">
                Signals, context, and source-linked reasoning make the recommendation layer credible
                enough to use in real operating workflows.
              </p>
            </CardContent>
          </Card>
          <Card className="border-[#D9E0EC] bg-white">
            <CardContent className="space-y-3 p-7">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#4154A3]">
                For governance
              </p>
              <h3 className="text-2xl font-semibold tracking-tight text-[#1B2544]">
                Safe execution by design
              </h3>
              <p className="text-sm leading-7 text-[#5F6E93]">
                The platform keeps truth protected, approvals explicit, and every action traceable
                across the full execution path.
              </p>
            </CardContent>
          </Card>
        </div>
      </SectionBlock>

      <CtaBand
        eyebrow="Next"
        title="The architecture page shows why this platform can support trustworthy AI"
        description="If platform capability proves breadth, architecture proves discipline. That is usually the page buyers need before they believe the product is safe enough to matter."
        primaryAction={{ label: "Open architecture", to: "/architecture" }}
        secondaryAction={{ label: "Request Demo", to: "/demo" }}
      />
    </>
  );
}
