import { ArrowRight, CheckCircle2, GitBranch, Layers, ShieldCheck, Sparkles, Users } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { HomeHeroPreview } from "@/components/home/home-hero-preview";
import { WorkspaceExperienceDirectory } from "@/components/pages/public-workspace-pages";
import { MarketingClose, SectionIntro, SolutionLinks } from "@/components/marketing/visual-sections";
import { ClaimNote } from "@/components/product-sections";
import Link from "@/components/marketing-link";

/**
 * `/product` — the Workbench positioning, as the founder set it out.
 *
 * The page states what the product is (a decision surface over applications the customer already runs), what it is not
 * (a replacement, a portal, another dashboard), and who holds authority at each step. Everything claimed here is
 * something the product has to be able to prove; the four proof obligations close the page rather than hide in a doc.
 */

/**
 * Closing CTAs. Data rather than inline JSX so the destinations are greppable and a broken link is a build-time diff
 * instead of a runtime surprise.
 */
const CTAS = [
  { label: "Start with one team", href: "/get-started", note: "One team, one decision. No migration." },
  { label: "See the solutions", href: "/solutions", note: "How each function consumes the same Platform." },
];

const STEPS = [
  {
    name: "Extract",
    copy: "Connects the applications you already run. Credentials stay in your systems; nothing is migrated.",
    proof: "No replacement",
    Icon: Layers,
  },
  {
    name: "Reconcile",
    copy: "One entity, one number, one definition. Where sources disagree, the delta is shown, not averaged away.",
    proof: "The number is defensible",
    Icon: GitBranch,
  },
  {
    name: "Project",
    copy: "Surfaces the small number of things that need a human now, ranked, each with its sources attached.",
    proof: "Attention is the product",
    Icon: Sparkles,
  },
  {
    name: "Decide",
    copy: "You approve, reject or defer. Every decision is recorded with its owner, time and rationale.",
    proof: "The decision is yours, and it is auditable",
    Icon: Users,
  },
  {
    name: "Route",
    copy: "The follow-up goes to the agent you already use, under approval, with readback.",
    proof: "AI does the work; you keep the authority",
    Icon: ShieldCheck,
  },
];

const RIGHTS = [
  {
    title: "You decide.",
    body: "The call is never delegated to a model. Approve, reject or defer — recorded against your name, not an agent's.",
  },
  {
    title: "Agents work.",
    body: "Claude, Copilot, your own assistants: the ones you already pay for. The Workbench routes to them; it does not replace them.",
  },
  {
    title: "The Platform proves.",
    body: "What was known, what was chosen, what actually happened — provenance on every figure, readback after every execution.",
  },
];

const DOORS = [
  {
    door: "Use ours",
    what: "The Workbench: a decision queue, evidence beside each call, a decision log, and handoff to your agents.",
    where: "SpineWorkspace Workbench, web and mobile",
  },
  {
    door: "Keep yours",
    what: "The same reconciled signals delivered into the systems your teams already work in.",
    where: "Your CRM, success and support consoles, BI, chat, or your own apps via API",
  },
];

const IS_AND_IS_NOT = [
  ["A decision surface over your existing estate", "A replacement for your CRM, ERP or ticketing"],
  ["An optional place for decisions", "A portal you must migrate into"],
  ["The reconciler of what your apps say", "Another dashboard with another version of the number"],
  ["The governor of what agents may do", "A chatbot, or a new AI assistant to adopt"],
  ["Portable — the same signals land in your own tools", "A walled garden that keeps context to itself"],
];

const PROOF = [
  "One screen showing one real decision, with evidence from three or more applications.",
  "A decision logged with owner, timestamp, rationale and outcome.",
  "A handoff that executes in an agent the customer already uses, with approval and verified readback.",
  "The same decision visible inside the customer's own tool.",
];

export function ProductOverviewPage() {
  return (
    <ProductFrame>
      <PageHero
        badge="The Workbench"
        headline="The control center for the business."
        subhead="Connect the applications you already run, reconcile what they say into one trustworthy picture, and see only what needs a decision — with the evidence already assembled. You decide. The agents you already use do the work."
        primaryCta={{ label: "See a decision in context", href: "/demo" }}
        secondaryCta={{ label: "Explore the Platform", href: "/platform" }}
        art={<HomeHeroPreview />}
      />

      <WorkspaceExperienceDirectory />

      <section className="px-5 pt-2 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-sm font-semibold text-[#0b1437]">
            Replace nothing. Juggle nothing. Your systems of record stay exactly where they are.
          </p>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <SectionIntro
            eyebrow="What the Workbench does"
            title="Five steps, and nothing else."
            description="Each step earns its place by making a claim the product can prove."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map(({ name, copy, proof, Icon }, index) => (
              <article
                key={name}
                className="rounded-2xl border border-[#dce8f7] bg-white p-6 transition hover:border-[#a3caff]"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-[#f0f7ff] text-[#006fe8]">
                    <Icon className="size-4" strokeWidth={1.5} aria-hidden />
                  </span>
                  <span className="font-mono text-xs text-[#6b7f96]">{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="text-base font-semibold text-[#0b1437]">{name}</h3>
                </div>
                <p className="text-sm leading-relaxed text-[#4a5a6f]">{copy}</p>
                <p className="mt-4 flex items-start gap-2 text-xs font-medium text-[#0b6b4f]">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} aria-hidden />
                  {proof}
                </p>
              </article>
            ))}
          </div>
          <p className="mt-6 max-w-2xl text-xs leading-relaxed text-[#6b7f96]">
            Nothing executes without an approval. A proposal that has not been approved is not a pending action — it is a
            question.
          </p>
        </div>
      </section>

      <section className="border-y border-[#dce8f7] bg-[#f8fbff] px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <SectionIntro eyebrow="Decision rights" title="Who decides, who works, who proves." />
          <div className="grid gap-6 sm:grid-cols-3">
            {RIGHTS.map(({ title, body }) => (
              <div key={title}>
                <h3 className="mb-2 text-base font-semibold text-[#0b1437]">{title}</h3>
                <p className="text-sm leading-relaxed text-[#4a5a6f]">{body}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-lg font-medium text-[#0b1437]">
            AI proposes. A human decides. The system proves what occurred.
          </p>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <SectionIntro
            eyebrow="Two doors, one truth"
            title="Use ours. Keep yours. The number cannot diverge."
            description="The Platform reconciles once. Where that picture surfaces is your choice — start with one door and add the other later, without re-integrating anything."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {DOORS.map(({ door, what, where }) => (
              <article key={door} className="rounded-2xl border border-[#dce8f7] bg-white p-6">
                <h3 className="mb-3 text-base font-semibold text-[#0b1437]">{door}</h3>
                <p className="text-sm leading-relaxed text-[#4a5a6f]">{what}</p>
                <p className="mt-4 font-mono text-xs text-[#6b7f96]">{where}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <SectionIntro eyebrow="What it is not" title="The line we do not cross." />
          <div className="overflow-hidden rounded-2xl border border-[#dce8f7]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#f8fbff] text-xs uppercase tracking-wide text-[#6b7f96]">
                  <th scope="col" className="px-5 py-3 font-medium">
                    It is
                  </th>
                  <th scope="col" className="px-5 py-3 font-medium">
                    It is not
                  </th>
                </tr>
              </thead>
              <tbody>
                {IS_AND_IS_NOT.map(([is, isNot]) => (
                  <tr key={is} className="border-t border-[#dce8f7]">
                    <td className="px-5 py-3 text-[#0b1437]">{is}</td>
                    <td className="px-5 py-3 text-[#4a5a6f]">{isNot}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-8">
        <div className="mx-auto max-w-[1180px]">
          <SectionIntro
            eyebrow="Proof obligations"
            title="Four things make this claim true."
            description="Until all four are demonstrable on real work, the positioning stays a promise."
          />
          <ol className="space-y-3">
            {PROOF.map((item, index) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-[#0b1437]">
                <span className="mt-0.5 font-mono text-xs text-[#006fe8]">{String(index + 1).padStart(2, "0")}</span>
                {item}
              </li>
            ))}
          </ol>
          <Link
            href="/demo"
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#006fe8] transition-all hover:gap-3"
          >
            See a decision in context
            <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden />
          </Link>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8">
        <div className="mx-auto flex max-w-[1180px] flex-wrap gap-4">
          {CTAS.map((cta) => (
            <Link
              key={cta.href}
              href={cta.href}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#006fe8] px-5 text-sm font-medium text-white"
            >
              {cta.label}
              <ArrowRight size={15} />
            </Link>
          ))}
        </div>
      </section>

      <SolutionLinks />

      <MarketingClose title="Replace nothing. Juggle nothing. Decide faster." />
      <ClaimNote />
    </ProductFrame>
  );
}
