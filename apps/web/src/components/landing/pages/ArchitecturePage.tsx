import {
  BrainCircuit,
  Database,
  FileStack,
  ShieldCheck,
  Signal,
  Split,
  Workflow,
} from "lucide-react";

import { Card, CardContent } from "../ui/card";
import { CtaBand, ProofCard, ProofHero, SectionBlock, StepFlow } from "./ProofPageScaffold";

const architectureLayers = [
  {
    icon: Database,
    title: "Spine (truth layer)",
    description:
      "The single source of truth for structured data, extracted signals, and entity identity.",
    bullets: [
      "Anchors canonical entities and source lineage",
      "Stores governed updates, not speculative AI output",
      "Preserves a stable truth boundary for the whole system",
    ],
  },
  {
    icon: FileStack,
    title: "Knowledge layer (context layer)",
    description:
      "Unstructured content such as docs, chat, email, and files prepared for retrieval.",
    bullets: [
      "Chunked and embedded for contextual search",
      "Linked back to entities and situations",
      "Used as evidence and context, not allowed to overwrite truth",
    ],
  },
  {
    icon: Signal,
    title: "Signals layer",
    description:
      "The event-driven layer that detects meaningful change, drift, risk, and opportunity.",
    bullets: [
      "Surfaces anomalies and operational pressure early",
      "Connects movement across systems into one signal picture",
      "Turns raw events into something the business can act on",
    ],
  },
  {
    icon: BrainCircuit,
    title: "Cognitive layer",
    description:
      "Where AI reasoning, recommendations, and governed execution proposals are produced.",
    bullets: [
      "Think and recommend over truth plus context",
      "Prepare action proposals instead of silently acting",
      "Route every proposed action through governance",
    ],
  },
];

const architectureFlows = [
  {
    label: "Flow A",
    title: "Structured data",
    description:
      "Connectors feed the pipeline, the pipeline normalizes to schema, and the Spine becomes the stable operational truth.",
  },
  {
    label: "Flow B",
    title: "Unstructured data",
    description:
      "Files, chat, docs, and other artifacts go through extraction and are linked into Spine plus Knowledge for contextual reasoning.",
  },
  {
    label: "Flow C",
    title: "AI knowledge",
    description:
      "AI outputs are triaged, reviewed, approved, and only then allowed to compound into the library or proposed workflow actions.",
  },
  {
    label: "Boundary",
    title: "Truth protection",
    description:
      "AI never writes truth directly. All updates pass through governed pipelines that preserve source lineage, approval, and auditability.",
  },
  {
    label: "Control plane",
    title: "Runtime control",
    description:
      "Tenant readiness, activation state, and AI eligibility are centrally controlled so intelligence only runs when the platform is ready.",
  },
];

export function ArchitecturePage() {
  return (
    <>
      <ProofHero
        eyebrow="Architecture"
        title="Built on a clear separation between truth, context, and intelligence"
        description="Architecture is the strongest proof page because it shows discipline. IntegrateWise is designed so AI can reason in context without ever being allowed to become the source of truth."
        primaryAction={{ label: "See the workspace", to: "/workspace" }}
        secondaryAction={{ label: "Explore product", to: "/product" }}
        stats={[
          {
            label: "Truth boundary",
            value: "Spine is truth",
            detail:
              "Structured truth stays governed and source-anchored, even when AI participates in the workflow.",
          },
          {
            label: "Context boundary",
            value: "Knowledge is context",
            detail:
              "Documents, chats, and files support reasoning but do not directly mutate canonical business truth.",
          },
          {
            label: "Execution boundary",
            value: "Approval required",
            detail:
              "AI can suggest and prepare action, but execution stays under policy and human control.",
          },
        ]}
      />

      <SectionBlock
        eyebrow="Core Layers"
        title="The architecture separates concerns so the system stays trustworthy"
        description="This separation is not cosmetic. It is what makes it possible to support explainable recommendations, governed execution, and enterprise-grade traceability in one product."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {architectureLayers.map((layer) => (
            <ProofCard key={layer.title} {...layer} />
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        eyebrow="Data Flows"
        title="Three flows, one governed system"
        description="Structured records, unstructured evidence, and AI-generated output all move through different paths so the system can compound knowledge without compromising truth."
      >
        <StepFlow steps={architectureFlows} />
      </SectionBlock>

      <SectionBlock
        eyebrow="Truth Boundary"
        title="Why this architecture matters"
        description="The goal is not just technical cleanliness. The goal is to make AI safe enough for real operating decisions."
      >
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <Card className="border-[#D9E0EC] bg-[linear-gradient(180deg,#FFFFFF_0%,#F7FAFF_100%)]">
            <CardContent className="space-y-5 p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2FF] text-[#4154A3]">
                  <Split className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight text-[#1B2544]">
                    Safe AI execution starts with clean boundaries
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#5F6E93]">
                    The system is explicit about what can be treated as truth, what is context for
                    reasoning, and what requires approval before action. That is what prevents
                    hallucination-driven decisions from crossing directly into execution.
                  </p>
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <Card className="border-[#D9E0EC] bg-white">
                  <CardContent className="space-y-2 p-5">
                    <p className="text-sm font-medium text-[#4154A3]">Traceability</p>
                    <p className="text-sm leading-6 text-[#475569]">
                      Every signal and recommendation can be traced back to evidence and source
                      records.
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-[#D9E0EC] bg-white">
                  <CardContent className="space-y-2 p-5">
                    <p className="text-sm font-medium text-[#4154A3]">Safety</p>
                    <p className="text-sm leading-6 text-[#475569]">
                      AI cannot silently mutate truth or trigger actions outside the governed path.
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-[#D9E0EC] bg-white">
                  <CardContent className="space-y-2 p-5">
                    <p className="text-sm font-medium text-[#4154A3]">Scalability</p>
                    <p className="text-sm leading-6 text-[#475569]">
                      Separate layers make it possible to extend the system without collapsing trust
                      boundaries.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#D9E0EC] bg-white">
            <CardContent className="space-y-4 p-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--iw-mkt-accent-light)] text-[var(--iw-mkt-accent)]">
                <Workflow className="h-5 w-5" />
              </div>
              <h3 className="text-2xl font-semibold tracking-tight text-[#1B2544]">
                Runtime control plane
              </h3>
              <p className="text-sm leading-7 text-[#5F6E93]">
                The control plane tracks tenant readiness, determines AI eligibility, activates the
                right capabilities, and keeps service behavior consistent as the system evolves.
              </p>
              <div className="rounded-2xl border border-[#D9E0EC] bg-[#F8FAFD] p-5">
                <p className="text-sm font-medium text-[#4154A3]">
                  Built for real-world complexity
                </p>
                <p className="mt-2 text-sm leading-7 text-[#5F6E93]">
                  That means multiple tools, multiple data shapes, partial readiness, approval
                  requirements, and teams that need evidence before they will trust a
                  recommendation.
                </p>
              </div>
              <div className="rounded-2xl border border-[#D9E0EC] bg-[#F8FAFD] p-5">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-[#4154A3]" />
                  <p className="text-sm font-medium text-[#1B2544]">
                    No hallucination-based decisions
                  </p>
                </div>
                <p className="mt-2 text-sm leading-7 text-[#5F6E93]">
                  The architecture is deliberately opinionated so recommendations stay grounded and
                  execution stays safe.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </SectionBlock>

      <CtaBand
        eyebrow="Proof"
        title="The best way to make this architecture real is to show it through a use case"
        description="Buyers usually believe the system when they can see the signal, the insight, the proposed action, and the approval step in one concrete story."
        primaryAction={{ label: "Open use cases", to: "/use-cases" }}
        secondaryAction={{ label: "Request Demo", to: "/demo" }}
      />
    </>
  );
}
