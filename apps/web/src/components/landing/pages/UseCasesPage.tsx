import { AlertTriangle, BellRing, Clock3, RefreshCcw, TrendingUp } from "lucide-react";

import { Badge } from "../ui/badge";
import { Card, CardContent } from "../ui/card";
import { CtaBand, ProofCard, ProofHero, SectionBlock, StepFlow } from "./ProofPageScaffold";

const useCases = [
  {
    icon: AlertTriangle,
    title: "Churn risk detection",
    description: "Detect risk before it impacts revenue and before a dashboard turns red.",
    bullets: [
      "Usage drops and engagement changes detected early",
      "Support issues correlated with account history",
      "Health score decline explained with evidence, not just scoring",
    ],
  },
  {
    icon: BellRing,
    title: "Renewal management",
    description:
      "Never miss the renewal signal hidden across CRM, support, product, and stakeholder activity.",
    bullets: [
      "Upcoming renewals surfaced with readiness context",
      "Risk and expansion signals considered together",
      "AI highlights which accounts need intervention first",
    ],
  },
  {
    icon: TrendingUp,
    title: "Expansion opportunities",
    description: "Identify growth signals while there is still time to turn them into pipeline.",
    bullets: [
      "Increased usage and adoption shifts surfaced automatically",
      "New stakeholder engagement linked to account potential",
      "Recommended plays prepared with rationale and evidence",
    ],
  },
  {
    icon: Clock3,
    title: "Support escalation",
    description:
      "Prevent SLA breaches and surface enterprise risk before support pressure becomes business risk.",
    bullets: [
      "Ticket aging and priority escalation monitored continuously",
      "Enterprise account alerts tied back to revenue exposure",
      "Approvals keep action safe while response time stays fast",
    ],
  },
];

const outcomeFlow = [
  {
    label: "Signal",
    title: "Something changes",
    description:
      "A usage dip, support pressure, stakeholder change, or renewal deadline appears across the connected stack.",
  },
  {
    label: "Insight",
    title: "The system explains why",
    description:
      "IntegrateWise joins the signal to history, evidence, and business context so the team sees meaning and urgency.",
  },
  {
    label: "Action",
    title: "A next-best move is prepared",
    description:
      "The AI layer drafts the recommended next step, owner, and timing based on the state of the account or process.",
  },
  {
    label: "Approval",
    title: "Humans stay in the loop",
    description:
      "Nothing executes without review, policy validation, and approval when required by the workflow.",
  },
  {
    label: "Result",
    title: "The business outcome is tracked",
    description:
      "Teams can measure whether the intervention prevented churn, improved response, or created expansion momentum.",
  },
];

export function UseCasesPage() {
  return (
    <>
      <ProofHero
        eyebrow="Use Cases"
        title="Revenue and operations use cases that show the system is real"
        description="This is where category language becomes buyer language. Each use case demonstrates how IntegrateWise moves from signal to insight to governed action in situations leaders already care about."
        primaryAction={{ label: "Request Demo", to: "/demo" }}
        secondaryAction={{ label: "See the workspace", to: "/workspace" }}
        stats={[
          {
            label: "Buyer value",
            value: "Signal to outcome",
            detail: "Every use case is framed around a business result, not a feature list.",
          },
          {
            label: "AI stance",
            value: "Evidence-backed",
            detail:
              "Recommendations are tied to account history, support pressure, and operational context.",
          },
          {
            label: "Control model",
            value: "Governed action",
            detail: "The system proposes the move and keeps humans in control of execution.",
          },
        ]}
      />

      <SectionBlock
        eyebrow="Use Cases"
        title="Four high-value operating stories"
        description="These are the kinds of scenarios that make the architecture and platform capabilities immediately tangible to a buyer."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {useCases.map((useCase) => (
            <ProofCard key={useCase.title} {...useCase} />
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        eyebrow="Operating Pattern"
        title="Every use case follows the same governed loop"
        description="That consistency matters. It proves the system is a repeatable operating layer, not a set of one-off automations."
      >
        <StepFlow steps={outcomeFlow} />
      </SectionBlock>

      <SectionBlock
        eyebrow="Sample Scenario"
        title="A concrete example buyers can picture in their own environment"
        description="Global Solutions is up for renewal in 90 days. Usage is down 40 percent, three support tickets are aging, and stakeholder activity has dropped. IntegrateWise turns that into an intervention before the account goes red."
      >
        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="border-[#D9E0EC] bg-white">
            <CardContent className="p-8">
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="border-[#D9E0EC] bg-[#FFF7ED] text-[#C2410C]">
                  Usage down 40%
                </Badge>
                <Badge variant="outline" className="border-[#D9E0EC] bg-[#EFF6FF] text-[#1D4ED8]">
                  3 support tickets
                </Badge>
                <Badge variant="outline" className="border-[#D9E0EC] bg-[#ECFDF3] text-[#047857]">
                  Renewal in 90 days
                </Badge>
              </div>

              <div className="mt-6 space-y-4">
                {[
                  "Signal: account behavior and support load drift in the same period.",
                  "Insight: the system correlates product usage, support stress, and renewal timing into one risk picture.",
                  "Proposal: schedule executive review, assign success owner, and prepare a recovery plan.",
                  "Approval: manager validates the intervention and sends it into execution.",
                  "Result: the account is handled before risk turns into lost revenue.",
                ].map((item) => (
                  <div key={item} className="rounded-2xl border border-[#D9E0EC] bg-[#F8FAFD] p-4">
                    <p className="text-sm leading-7 text-[#475569]">{item}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#D9E0EC] bg-[linear-gradient(180deg,#FFFFFF_0%,#F7FAFF_100%)]">
            <CardContent className="space-y-4 p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#4154A3]">
                <RefreshCcw className="h-5 w-5" />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight text-[#1B2544]">
                From signal to outcome
              </h3>
              <p className="text-sm leading-7 text-[#5F6E93]">
                This is the central proof pattern of the second app: not just that a signal exists,
                but that the system can turn it into an approved, trackable business response.
              </p>
            </CardContent>
          </Card>
        </div>
      </SectionBlock>

      <CtaBand
        eyebrow="Demo"
        title="The demo page should make one of these use cases feel live"
        description="If the use case page answers why buyers should care, the demo page answers what they will actually see when they ask for a walkthrough."
        primaryAction={{ label: "Open demo page", to: "/demo" }}
        secondaryAction={{ label: "Explore product", to: "/product" }}
      />
    </>
  );
}
