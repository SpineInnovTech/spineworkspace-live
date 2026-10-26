import { Bot, ShieldCheck } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { SolutionWorkbenchPreview } from "@/components/solution-workbench-preview";
import { MagicCard } from "@/components/ui/magic-card";
import { ROUTE_HERO } from "@/lib/route-content";
import { lead } from "@/lib/scan-copy";

/**
 * /demo — SpineWorkspace Product Website Content Master (Refined, 22 Oct 2026),
 * section 17 (Guided Example). Copy verbatim. One H1 per page (section 26.H).
 *
 * Reuses the Account Success domain Workbench view for the walkthrough, with
 * the Twin preparation and human review state legible (section 26.F). The
 * "Illustrative example · Fictional account scenario" label is shown visibly
 * beside the intro, before the workflow begins — not hidden in a tooltip,
 * footer, alt text or disclosure (section 26.F).
 */
const hero = ROUTE_HERO["/demo"];

const SCENES = [
  {
    step: "01",
    eyebrow: "THE SITUATION",
    heading: "An account review is approaching. A technical commitment is still open.",
    body: [
      "The account owner needs to understand whether a delayed integration milestone affects the customer's planned rollout.",
      "The relevant story is spread across an account plan, a support issue, a project update and meeting notes.",
    ],
  },
  {
    step: "02",
    eyebrow: "THE CONTEXT",
    heading: "Bring the permitted evidence into one review.",
    body: [
      "The account view relates the customer goal, the open commitment and the available technical updates. The source references remain visible.",
      "One important question is unresolved: the latest support update does not establish whether the milestone can still be met.",
    ],
  },
] as const;

const DECISION = [
  {
    step: "04",
    eyebrow: "THE DECISION",
    heading: "Review the proposal and its scope.",
    body: [
      "The account owner checks the evidence and proposed follow-up. If the requested operation is supported, Runtime evaluates whether it can proceed and whether approval is required.",
      "A change to the proposal's target or operation calls for an appropriate authority evaluation.",
    ],
  },
  {
    step: "05",
    eyebrow: "THE FOLLOW-THROUGH",
    heading: "Keep the requested action and its result distinct.",
    body: [
      "If the operation proceeds, the work records its status and the result that can be observed. A request accepted by a source system remains pending until the relevant completion evidence is available.",
      "The next account review can continue from the decision, the follow-up and any unresolved question.",
    ],
  },
] as const;

export function DemoPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section relative border-t border-[#D6E8F8] bg-white py-16 sm:py-20" aria-labelledby="demo-label-section">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <span className="ws-demo-label inline-flex items-center gap-2 rounded-full border border-[#CCE3F5] bg-[#EAF5FC] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#006FE8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#006FE8]" />
              Illustrative example · Fictional account scenario
            </span>
            <h2 id="demo-label-section" className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">
              A fictional account, start to finish
            </h2>
          </div>
          <div className="ws-card-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-12">
            {[...SCENES, ...DECISION].map((scene) => (
              <MagicCard
                as="article"
                className="ws-content-card h-full rounded-2xl border border-[#CBE5FA] bg-white shadow-xs"
                innerClassName="gap-3 p-6 text-left"
                key={scene.step}
              >
                <div className="ws-feature-card-head flex items-center justify-between border-b border-[#D6E8F8] pb-2">
                  <span className="font-mono text-xs font-bold text-[#006FE8]">{scene.step}</span>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#526479]">{scene.eyebrow}</span>
                </div>
                <h3 id={`demo-${scene.step}`} className="m-0 text-base font-semibold text-[#082B5E]">{scene.heading}</h3>
                <p className="m-0 text-sm leading-relaxed text-[#4E607A]">{lead(scene.body[0] ?? "")}</p>
              </MagicCard>
            ))}
          </div>
          <div className="ws-solution-preview-wrap overflow-hidden rounded-2xl border border-[#CBE5FA] bg-white p-4 sm:p-6 shadow-md">
            <SolutionWorkbenchPreview domain="account-success" />
          </div>
          <p className="ws-illustrative-label mt-3 text-center text-xs text-[#526479]">Illustrative view</p>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft relative border-t border-[#D6E8F8] bg-[#F0F8FF] py-16 sm:py-20" aria-labelledby="demo-03">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-8 max-w-3xl">
            <h2 id="demo-03" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">
              The Twin prepares. A person reviews.
            </h2>
          </div>
          <div className="ws-twin-exchange mx-auto max-w-2xl rounded-2xl border border-[#CBE5FA] bg-white p-6 sm:p-8 shadow-xs">
            <div className="ws-twin-exchange-head flex items-center gap-3 border-b border-[#D6E8F8] pb-4">
              <span className="ws-twin-exchange-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EBF7FF] text-[#006FE8]">
                <Bot size={18} />
              </span>
              <div>
                <strong className="block text-sm font-bold text-[#082B5E]">Spine Twin · Example response</strong>
                <small className="block text-xs text-[#526479]">Prepared from permitted account context</small>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#3A506B]">
              The open integration milestone may affect the planned rollout. The available updates do
              not confirm a revised delivery date.
            </p>
            <div className="ws-preview-review mt-6 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-900">
              <ShieldCheck size={14} className="text-amber-600" /> Human review · awaiting approval
            </div>
          </div>
        </div>
      </section>

      <PageFinalCta
        titleId="demo-final"
        title="The evidence, the decision and the outcome stay with the work."
        actions={[
          { href: "/contact?topic=demo", label: "Discuss a walkthrough of your environment" },
          { href: "/get-started", label: "Evaluate your own workflow", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
