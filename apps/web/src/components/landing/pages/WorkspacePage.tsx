import {
  BrainCircuit,
  Building2,
  CheckCheck,
  FileSearch,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";

import { Card, CardContent } from "../ui/card";
import { CtaBand, ProofCard, ProofHero, SectionBlock, StepFlow } from "./ProofPageScaffold";

const workspacePillars = [
  {
    icon: LayoutDashboard,
    title: "Everything in one place",
    description:
      "Customers, revenue, operations, and conversations converge into one shared workspace.",
    bullets: [
      "One operating surface instead of tool switching",
      "Teams work from the same business picture",
      "Context travels with the entity, not with the tab you left open",
    ],
  },
  {
    icon: FileSearch,
    title: "Context is built in",
    description:
      "The workspace keeps evidence, history, and relationship context available at the point of decision.",
    bullets: [
      "No rebuilding context from CRM, docs, and chat every time",
      "Entity views carry history, evidence, and source linkage",
      "AI reasoning stays grounded in what the team can verify",
    ],
  },
  {
    icon: BrainCircuit,
    title: "AI is embedded",
    description:
      "Signals surface automatically, insights are explained, and actions are recommended where work actually happens.",
    bullets: [
      "Recommendations appear in operational context",
      "AI explains why the recommendation matters now",
      "The team can review before action moves forward",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Control is built in",
    description: "Nothing executes without approval and every action path keeps an audit trail.",
    bullets: [
      "Governance is part of the workspace, not a side process",
      "Approvals and policy checks are visible to the operator",
      "Execution history is traceable from recommendation to outcome",
    ],
  },
];

const workspaceFlow = [
  {
    label: "Data",
    title: "Business systems connect",
    description:
      "Structured records, events, and content enter the operating layer through governed integration paths.",
  },
  {
    label: "Context",
    title: "The workspace becomes usable",
    description:
      "Entity views, evidence, and related history are assembled into one place where teams can reason faster.",
  },
  {
    label: "Signals",
    title: "Change rises to the surface",
    description:
      "The workspace shows what requires attention instead of forcing teams to hunt for it across systems.",
  },
  {
    label: "Decisions",
    title: "Humans review recommendations",
    description:
      "The product proposes next steps in the flow of work and helps humans approve the right action.",
  },
  {
    label: "Actions",
    title: "Execution is pushed back into the stack",
    description:
      "Approved work runs into the systems that own execution while the workspace keeps the audit history intact.",
  },
];

export function WorkspacePage() {
  return (
    <>
      <ProofHero
        eyebrow="Workspace"
        title="The workspace is where the product becomes an execution system"
        description="This page bridges proof and usage. It shows what the workspace feels like, what the operator sees, and why IntegrateWise is not just a reporting layer sitting above the stack."
        primaryAction={{ label: "See the demo", to: "/demo" }}
        secondaryAction={{ label: "View use cases", to: "/use-cases" }}
        stats={[
          {
            label: "Working style",
            value: "One operating surface",
            detail: "The workspace gives teams one place to understand the business and act on it.",
          },
          {
            label: "AI behavior",
            value: "Embedded, not bolted on",
            detail:
              "Recommendations show up where operators already work instead of living in a separate assistant pane.",
          },
          {
            label: "Governance",
            value: "Approval and audit",
            detail:
              "Control is part of the interface so trust does not depend on hidden workflow rules.",
          },
        ]}
      />

      <SectionBlock
        eyebrow="The Workspace"
        title="Everything the operator needs, without rebuilding context"
        description="A convincing workspace page should make the buyer feel the difference between another dashboard and a real operating environment."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {workspacePillars.map((pillar) => (
            <ProofCard key={pillar.title} {...pillar} />
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        eyebrow="Execution System"
        title="From workspace to governed execution"
        description="The workspace is important because it turns data and context into decisions and tracked actions in one continuous flow."
      >
        <StepFlow steps={workspaceFlow} />
      </SectionBlock>

      <SectionBlock
        eyebrow="What The Buyer Should Picture"
        title="A single account view with signals, recommendations, and control in the same screen"
        description="That is the core experience to make tangible in the second app. It should feel like the business is running here, not just being observed here."
      >
        <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <Card className="border-[#D9E0EC] bg-white">
            <CardContent className="space-y-4 p-8">
              {[
                "Account 360 anchored in the Spine",
                "Signals surfaced automatically from product, support, and operations",
                "Evidence-backed AI recommendation visible in-line",
                "Approval state and audit trail visible before execution",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-[#D9E0EC] bg-[#F8FAFD] p-4"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--iw-mkt-accent-light)] text-[var(--iw-mkt-accent)]">
                    <CheckCheck className="h-4 w-4" />
                  </div>
                  <p className="text-sm leading-7 text-[#475569]">{item}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-[#D9E0EC] bg-[linear-gradient(180deg,#FFFFFF_0%,#F7FAFF_100%)]">
            <CardContent className="space-y-4 p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#4154A3]">
                <Building2 className="h-5 w-5" />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight text-[#1B2544]">
                Where your business actually runs
              </h3>
              <p className="text-sm leading-7 text-[#5F6E93]">
                The message of this page is simple: IntegrateWise is not another place to look. It
                is the place where context, recommendations, approvals, and actions converge.
              </p>
            </CardContent>
          </Card>
        </div>
      </SectionBlock>

      <CtaBand
        eyebrow="Next"
        title="The demo page should show this workspace in motion"
        description="Once the buyer understands the workspace, the next question is what the live walk-through looks like. That is exactly what the demo page needs to answer."
        primaryAction={{ label: "Open demo", to: "/demo" }}
        secondaryAction={{ label: "Request Demo", to: "/demo" }}
      />
    </>
  );
}
