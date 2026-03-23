import { Award, BrainCircuit, Building2, ShieldCheck, TrendingUp } from "lucide-react";

import { Card, CardContent } from "../ui/card";
import { CtaBand, ProofCard, ProofHero, SectionBlock } from "./ProofPageScaffold";

const founderProof = [
  {
    icon: Award,
    title: "Founder context",
    description:
      "Nirmal Prince J brings more than a decade of enterprise systems and integration experience.",
    bullets: [
      "13+ years across enterprise systems and integrations",
      "Former Salesforce and MuleSoft customer success experience",
      "Exposure to multiple industries and operating models",
    ],
  },
  {
    icon: Building2,
    title: "Repeated problem",
    description: "The same operating failure kept showing up across companies and stacks.",
    bullets: [
      "Fragmented systems and fragmented context",
      "Reactive decisions because the signal arrived too late",
      "Weak AI output because the context model was incomplete",
    ],
  },
  {
    icon: BrainCircuit,
    title: "The solution path",
    description: "A unified Spine that connects systems into one governed operating layer.",
    bullets: [
      "Truth, context, intelligence, and action separated clearly",
      "AI supported by evidence and approval gates",
      "One system that compounds understanding over time",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Why buyers trust it",
    description:
      "The architecture and operating stance are designed for real-world use, not flashy demos.",
    bullets: [
      "Traceability and human approval built in",
      "No migration requirement to start proving value",
      "A clear line between what AI suggests and what humans authorize",
    ],
  },
];

export function StoryPage() {
  return (
    <>
      <ProofHero
        eyebrow="Founder and Proof"
        title="Why the Spine exists"
        description="IntegrateWise comes from a repeated real-world pattern: businesses do not just struggle with too many tools. They struggle because the truth, the context, and the decision layer are disconnected, which makes teams reactive and AI unreliable."
        primaryAction={{ label: "See product", to: "/product" }}
        secondaryAction={{ label: "Request Demo", to: "/demo" }}
        stats={[
          {
            label: "Founder experience",
            value: "13+ years",
            detail:
              "Enterprise systems, integrations, and customer operating complexity across industries.",
          },
          {
            label: "Core problem",
            value: "Fragmented context",
            detail:
              "The recurring cause behind weak visibility, weak AI output, and reactive execution.",
          },
          {
            label: "Platform answer",
            value: "One Spine",
            detail:
              "A single system connecting truth, context, intelligence, and action with control.",
          },
        ]}
      />

      <SectionBlock
        eyebrow="The Pattern"
        title="From repeated operational pain to product thesis"
        description="This page exists to build trust. It should help buyers understand that the product did not start as a vague AI idea. It started from a consistent systems problem seen repeatedly in the field."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {founderProof.map((item) => (
            <ProofCard key={item.title} {...item} />
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        eyebrow="Proof"
        title="From pattern to platform"
        description="The strongest proof is not just who built it. It is the operating logic behind the product and the business outcomes it is designed to improve."
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="border-[#D9E0EC] bg-white">
            <CardContent className="space-y-3 p-7">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#4154A3]">
                <TrendingUp className="h-5 w-5" />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight text-[#1B2544]">
                Revenue protection
              </h3>
              <p className="text-sm leading-7 text-[#5F6E93]">
                The system is designed to catch risk and opportunity before they become lost revenue
                or missed expansion.
              </p>
            </CardContent>
          </Card>
          <Card className="border-[#D9E0EC] bg-white">
            <CardContent className="space-y-3 p-7">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--iw-mkt-accent-light)] text-[var(--iw-mkt-accent)]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight text-[#1B2544]">
                Better decisions
              </h3>
              <p className="text-sm leading-7 text-[#5F6E93]">
                Teams move faster because they are not reconstructing context every time a decision
                matters.
              </p>
            </CardContent>
          </Card>
          <Card className="border-[#D9E0EC] bg-white">
            <CardContent className="space-y-3 p-7">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#C2410C]">
                <BrainCircuit className="h-5 w-5" />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight text-[#1B2544]">
                Stronger AI outputs
              </h3>
              <p className="text-sm leading-7 text-[#5F6E93]">
                AI becomes useful only when it can think with context and remain inside governed
                execution boundaries.
              </p>
            </CardContent>
          </Card>
        </div>
      </SectionBlock>

      <CtaBand
        eyebrow="Story to System"
        title="One Spine. One truth boundary. One system for understanding and acting on the business."
        description="This founder page should not end in biography. It should end by moving the buyer into the product, platform, or demo story with more trust than they had before."
        primaryAction={{ label: "Explore product", to: "/product" }}
        secondaryAction={{ label: "Request Demo", to: "/demo" }}
      />
    </>
  );
}
