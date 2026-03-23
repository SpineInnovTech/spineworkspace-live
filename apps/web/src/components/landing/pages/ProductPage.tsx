import {
  BrainCircuit,
  Building2,
  ShieldCheck,
  Sparkles,
  ArrowRightLeft,
  Radar,
  SearchCheck,
} from "lucide-react";
import { Link } from "react-router";

import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { CtaBand, ProofCard, ProofHero, SectionBlock, StepFlow } from "./ProofPageScaffold";

const productCapabilities = [
  {
    icon: Building2,
    title: "Account + Business 360",
    description: "A complete, real-time view of every customer and business entity.",
    bullets: [
      "CRM, support, product, finance, and docs in one view",
      "Full history and context with source traceability",
      "Shared operating picture for every team",
    ],
  },
  {
    icon: Radar,
    title: "Signals and insights",
    description: "Early warnings, risks, and opportunities surfaced automatically.",
    bullets: [
      "Usage changes, SLA drift, renewal risk, and expansion signals",
      "Signals linked back to real evidence instead of black-box scoring",
      "Teams act earlier because context arrives with the alert",
    ],
  },
  {
    icon: Sparkles,
    title: "AI recommendations",
    description: "Next best actions proposed with evidence, timing, and business context.",
    bullets: [
      "Explains why something matters now",
      "Connects history, current signals, and likely outcomes",
      "Keeps humans focused on decisions, not manual stitching",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Governed execution",
    description: "AI proposes. You approve. Nothing executes without control.",
    bullets: [
      "Approval gates before write-back or workflow execution",
      "Policy validation and audit trail built into the flow",
      "Safe automation without handing over the keys",
    ],
  },
];

const productFlow = [
  {
    label: "Signals",
    title: "Capture change early",
    description:
      "Behavioral drift, support pressure, usage movement, and entity changes are detected across connected systems.",
  },
  {
    label: "Insights",
    title: "Explain what changed",
    description:
      "Signals are connected to history, business context, and evidence so the team sees meaning instead of noise.",
  },
  {
    label: "Proposals",
    title: "Recommend what to do next",
    description:
      "IntegrateWise turns context into next-best-action proposals with timing, rationale, and expected impact.",
  },
  {
    label: "Approval",
    title: "Keep humans in control",
    description:
      "Every governed action passes through human approval and policy validation before execution begins.",
  },
  {
    label: "Action",
    title: "Execute with traceability",
    description:
      "Approved actions run back into your stack with full auditability, ownership, and outcome tracking.",
  },
];

const whyItMatters = [
  "No more fragmented context across tools",
  "No more reactive decisions after the damage is done",
  "No more blind AI without evidence or control",
];

export function ProductPage() {
  return (
    <>
      <ProofHero
        eyebrow="Product"
        title="The universal workspace powered by the Spine"
        description="IntegrateWise is where your business actually runs. It unifies your tools, documents, and conversations into one adaptive Spine so AI can surface signals, generate insights, and propose actions with evidence while you stay in control."
        primaryAction={{ label: "Request Demo", to: "/demo" }}
        secondaryAction={{ label: "See the architecture", to: "/architecture" }}
        stats={[
          {
            label: "Truth layer",
            value: "One Spine",
            detail: "One source of truth for entities, signals, and governed updates.",
          },
          {
            label: "Decision model",
            value: "AI with evidence",
            detail: "Reasoning is grounded in source-linked data and contextual knowledge.",
          },
          {
            label: "Execution model",
            value: "Approval first",
            detail: "No silent actions, no direct writes to truth, full audit trail.",
          },
        ]}
      />

      <SectionBlock
        eyebrow="What You Get"
        title="One operating layer for understanding and acting on your business"
        description="This is the product layer buyers need to understand before they ever log into the workspace. It proves what the system does, what it shows, and why it is materially different from a dashboard plus chatbot."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {productCapabilities.map((capability) => (
            <ProofCard key={capability.title} {...capability} />
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        eyebrow="How It Works"
        title="Signals to insight to governed action"
        description="IntegrateWise is not a chat wrapper and not another system of record. It operates as a governed intelligence layer between change in your stack and action in your business."
      >
        <StepFlow steps={productFlow} />
      </SectionBlock>

      <SectionBlock
        eyebrow="Why It Matters"
        title="The product exists to remove decision friction, not add another dashboard"
        description="The buyer outcome is simple: faster understanding, higher trust in AI recommendations, and safer execution across revenue, support, and operations."
      >
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <Card className="border-[#D9E0EC] bg-white">
            <CardContent className="space-y-4 p-8">
              {whyItMatters.map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--iw-mkt-accent-light)] text-[var(--iw-mkt-accent)]">
                    <SearchCheck className="h-4 w-4" />
                  </div>
                  <p className="text-base leading-7 text-[#334155]">{item}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-[#D9E0EC] bg-[linear-gradient(180deg,#FFFFFF_0%,#F6F9FF_100%)]">
            <CardContent className="p-8">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#4154A3]">
                Next Steps
              </p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#1B2544]">
                Go deeper into the proof system
              </h3>
              <div className="mt-6 space-y-3">
                <Button
                  asChild
                  variant="outline"
                  className="w-full justify-between border-[#D9E0EC] bg-white"
                >
                  <Link to="/platform">
                    Platform capabilities
                    <ArrowRightLeft className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="w-full justify-between border-[#D9E0EC] bg-white"
                >
                  <Link to="/workspace">
                    Workspace walkthrough
                    <ArrowRightLeft className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="w-full justify-between border-[#D9E0EC] bg-white"
                >
                  <Link to="/use-cases">
                    Revenue use cases
                    <ArrowRightLeft className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </SectionBlock>

      <CtaBand
        eyebrow="Conversion"
        title="Ready to see how this works in your environment?"
        description="IntegrateWise works with your existing stack. No migration required. We can show the exact signal, decision, and approval flows that fit your operating model."
        primaryAction={{ label: "Request Demo", to: "/demo" }}
        secondaryAction={{ label: "View use cases", to: "/use-cases" }}
      />
    </>
  );
}
