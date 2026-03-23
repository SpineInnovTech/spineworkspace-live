import {
  BadgeCheck,
  BrainCircuit,
  CheckCircle2,
  FileCheck2,
  MonitorPlay,
  ShieldCheck,
} from "lucide-react";
import { Link } from "react-router";

import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { CtaBand, ProofCard, ProofHero, SectionBlock } from "./ProofPageScaffold";

const demoHighlights = [
  {
    icon: MonitorPlay,
    title: "Account 360 view",
    description:
      "See how customer, revenue, product, support, and conversation context converge in one workspace.",
    bullets: [
      "One account view with full context",
      "Cross-system evidence linked in real time",
      "Entity history available without tool switching",
    ],
  },
  {
    icon: BrainCircuit,
    title: "AI recommendations",
    description:
      "Watch the system explain the signal and prepare the next-best action with evidence.",
    bullets: [
      "Recommendation grounded in source-linked context",
      "Why it matters shown clearly for the operator",
      "Decision support, not black-box automation",
    ],
  },
  {
    icon: FileCheck2,
    title: "Evidence-backed insights",
    description: "Every insight is traceable so teams can inspect before they trust.",
    bullets: [
      "Linked signals, context, and supporting artifacts",
      "Clear reasoning path for the user",
      "Proof before action",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Approval workflow",
    description:
      "See how the human approval step is built into the product before anything executes.",
    bullets: [
      "Approval token and policy checks in the flow",
      "Tracked execution after approval",
      "Auditability from proposal to result",
    ],
  },
];

export function DemoPage() {
  return (
    <>
      <ProofHero
        eyebrow="Demo"
        title="See IntegrateWise in action from signal to approval"
        description="The demo page should make the full product legible in one pass. Buyers should understand what they will see, why it matters, and how the workflow moves from account context to governed action."
        primaryAction={{ label: "Request Demo", to: "/signup" }}
        secondaryAction={{ label: "Explore product", to: "/product" }}
        stats={[
          {
            label: "Demo goal",
            value: "End-to-end understanding",
            detail:
              "Show how the system detects, explains, recommends, and routes action with control built in.",
          },
          {
            label: "Key promise",
            value: "Evidence before action",
            detail: "Every step in the walkthrough should make trust feel earned, not assumed.",
          },
          {
            label: "Conversion outcome",
            value: "Fits your stack",
            detail:
              "The demo should leave the buyer feeling that this can plug into their environment without migration.",
          },
        ]}
      />

      <SectionBlock
        eyebrow="What You'll See"
        title="The four moments a live demo needs to land"
        description="If these four moments are clear, the demo does the conversion work of the second app."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {demoHighlights.map((highlight) => (
            <ProofCard key={highlight.title} {...highlight} />
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        eyebrow="Sample Scenario"
        title="Global Solutions account walkthrough"
        description="Usage is down 40 percent. Three support tickets are open. Renewal is in 90 days. The demo should show how IntegrateWise detects the risk, explains why it matters, and prepares a governed response."
      >
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-[#D9E0EC] bg-white">
            <CardContent className="p-8">
              <div className="space-y-4">
                {[
                  {
                    title: "1. Account view opens",
                    text: "The workspace shows the full account picture, including health drift, support load, and renewal timing.",
                  },
                  {
                    title: "2. Signals are connected",
                    text: "The product correlates the usage decline with support pressure and changing stakeholder engagement.",
                  },
                  {
                    title: "3. AI prepares the move",
                    text: "An executive review and intervention plan are recommended with rationale and supporting evidence.",
                  },
                  {
                    title: "4. You approve",
                    text: "The manager validates the proposal, the action enters execution, and the audit trail remains intact.",
                  },
                ].map((step) => (
                  <div
                    key={step.title}
                    className="rounded-2xl border border-[#D9E0EC] bg-[#F8FAFD] p-5"
                  >
                    <h3 className="text-base font-semibold text-[#1B2544]">{step.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-[#5F6E93]">{step.text}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#D9E0EC] bg-[linear-gradient(180deg,#FFFFFF_0%,#F7FAFF_100%)]">
            <CardContent className="space-y-4 p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--iw-mkt-accent-light)] text-[var(--iw-mkt-accent)]">
                <BadgeCheck className="h-5 w-5" />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight text-[#1B2544]">
                Request a live demo
              </h3>
              <p className="text-sm leading-7 text-[#5F6E93]">
                The strongest close is simple: see how IntegrateWise fits your stack, your signal
                model, and your approval workflow.
              </p>
              <div className="space-y-3">
                {[
                  "See your use case, not a generic dashboard tour",
                  "Connect the story to your actual systems and data motion",
                  "Leave with a clear picture of signals, recommendations, and control",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-1 h-4 w-4 text-[var(--iw-mkt-accent)]" />
                    <p className="text-sm leading-7 text-[#475569]">{item}</p>
                  </div>
                ))}
              </div>
              <Button
                asChild
                size="lg"
                className="w-full rounded-full bg-[#4154A3] text-white hover:bg-[#33438B]"
              >
                <Link to="/signup">Request Demo</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </SectionBlock>

      <CtaBand
        eyebrow="Request Demo"
        title="See how IntegrateWise works inside your environment"
        description="No migration required. We can show the account view, the signal logic, the AI recommendation layer, and the approval workflow using the use case that matters most to your team."
        primaryAction={{ label: "Request Demo", to: "/signup" }}
        secondaryAction={{ label: "View workspace page", to: "/workspace" }}
      />
    </>
  );
}
