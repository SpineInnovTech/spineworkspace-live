import {
  AlertTriangle,
  BrainCircuit,
  Building2,
  CheckCircle2,
  Layers,
  MessageSquare,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
} from "lucide-react";
import {
  FeatureCard,
  PrimaryLinkButton,
  SecondaryLinkButton,
  SectionHeading,
  SiteContainer,
  SpinePreview,
} from "../SitePrimitives";

export function HomePage() {
  return (
    <div className="bg-page-surface-grey">
      <section className="overflow-hidden px-6 pb-20 pt-18 sm:pt-24 lg:px-10 lg:pb-28 lg:pt-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="inline-flex rounded-full border border-page-primary/15 bg-page-primary/5 px-4 py-2 text-sm font-semibold text-page-primary">
                The Knowledge Workspace empowered by AI and the Spine
              </p>
              <h1 className="mt-6 text-4xl font-bold tracking-tight text-page-navy-dark sm:text-5xl lg:text-7xl">
                The universal workspace that adapts to everyone.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-page-slate-dark">
                IntegrateWise connects your tools, shapes the Spine into your single source of
                truth, and lets AI think in context while every external action waits for approval.
              </p>
              <p className="mt-5 max-w-2xl text-base leading-7 text-page-slate">
                Proactive signals, department-specific workspaces, governed AI briefs, and one
                unified intelligence layer across Customer Success, Sales, RevOps, and beyond.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <PrimaryLinkButton to="/signup">Start free workspace</PrimaryLinkButton>
                <SecondaryLinkButton to="/demo">
                  <PlayCircle className="h-4 w-4" />
                  Watch demo
                </SecondaryLinkButton>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 text-sm text-page-slate">
                {[
                  "Universal L1 workspace that adapts by role and department",
                  "Universal L2 intelligence layer across every view",
                  "Approval-controlled AI with Spine-grounded context",
                ].map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm ring-1 ring-page-border-light"
                  >
                    <CheckCircle2 className="h-4 w-4 text-page-accent" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <SpinePreview />
          </div>
        </div>
      </section>

      <section className="border-y border-page-border-light bg-white py-10">
        <SiteContainer>
          <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-page-slate-light">
            Built for modern teams living across crm, support, docs, chat, files, and ai tools
          </p>
          <div className="mt-7 grid grid-cols-2 gap-4 text-center sm:grid-cols-3 lg:grid-cols-6">
            {["Salesforce", "Zendesk", "HubSpot", "Slack", "Gmail", "Notion"].map((tool) => (
              <div
                key={tool}
                className="rounded-2xl border border-page-border-light bg-page-surface-hover px-4 py-3 text-sm font-semibold text-page-slate-dark"
              >
                {tool}
              </div>
            ))}
          </div>
        </SiteContainer>
      </section>

      <section className="py-20 lg:py-28">
        <SiteContainer>
          <SectionHeading
            eyebrow="Why this exists"
            title="Teams still act as the human integration layer between fragmented tools."
            description="People bounce between CRM, support, email, docs, and AI chats just to understand what happened. IntegrateWise turns that fragmented activity into one Spine, one workspace, and one governed intelligence loop."
            align="center"
          />

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            <FeatureCard
              icon={AlertTriangle}
              title="Blind spots multiply"
              description="The real story of an account, deal, or issue is split across disconnected systems and hidden in operational noise."
              tone="accent"
            />
            <FeatureCard
              icon={MessageSquare}
              title="AI lacks context"
              description="Generic copilots can draft content, but they cannot reason across your real tools without a trustworthy operating context."
            />
            <FeatureCard
              icon={ShieldCheck}
              title="Automation loses trust"
              description="Teams want help, not runaway execution. Valuable AI must stay governed, auditable, and approval-first."
              tone="success"
            />
          </div>
        </SiteContainer>
      </section>

      <section className="bg-white py-20 lg:py-28">
        <SiteContainer>
          <SectionHeading
            eyebrow="Core system"
            title="The Spine is the SSOT and unified intelligence layer."
            description="It does not replace your tools. It connects them, shapes their truth into usable context, and becomes the operating layer AI can safely reason on top of."
          />

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            <FeatureCard
              icon={Layers}
              title="Truth from structured systems"
              description="CRM, support, billing, and operational systems are normalized into trusted entities and shared language."
            />
            <FeatureCard
              icon={BrainCircuit}
              title="Context from documents and conversations"
              description="Files, email, chat, and notes enrich the Spine so signals and decisions are grounded in real evidence."
              tone="accent"
            />
            <FeatureCard
              icon={ShieldCheck}
              title="Governed action on top"
              description="AI briefs, recommendations, and execution proposals live above the Spine and move only through approval gates."
              tone="success"
            />
          </div>
        </SiteContainer>
      </section>

      <section className="py-20 lg:py-28">
        <SiteContainer>
          <SectionHeading
            eyebrow="L1 + L2"
            title="Department-specific workspaces on the outside. One intelligence engine underneath."
            description="L1 adapts by team. L2 stays universal. Customer Success, Sales, RevOps, Support, Founders, and Operations all get their own shaped workspace, while the same governed intelligence loop powers signals, briefs, and approvals across every view."
          />

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            <FeatureCard
              icon={Users}
              title="Customer Success"
              description="Account health, churn risk, renewals, and proactive briefs tied back to evidence across CRM, support, email, and meetings."
            />
            <FeatureCard
              icon={Building2}
              title="Sales and RevOps"
              description="Pipeline quality, routing, forecast confidence, schema health, and next-best actions from the same underlying Spine."
              tone="accent"
            />
            <FeatureCard
              icon={Sparkles}
              title="Universal L2 intelligence"
              description="Signals, think, govern, hitl, and action layers remain consistent no matter which workspace view someone works in."
              tone="success"
            />
          </div>
        </SiteContainer>
      </section>

      <section className="bg-white py-20 lg:py-28">
        <SiteContainer>
          <SectionHeading
            eyebrow="How it works"
            title="From connection to signal to approval in one governed loop."
            description="Start with one tool, build the initial Spine, get proactive AI signals, and keep human judgment in control the whole time."
            align="center"
          />

          <div className="mt-14 grid gap-6 lg:grid-cols-4">
            {[
              [
                "1. Connect tools",
                "Email, CRM, support, docs, chat, and AI sessions enter through the right flow path.",
              ],
              [
                "2. Build the Spine",
                "Loader and normalizer create a living SSOT for accounts, contacts, activities, files, and context.",
              ],
              [
                "3. Generate signals",
                "AI sees the full operating context and proposes a brief, risk, next-best action, or workflow.",
              ],
              [
                "4. Approve before action",
                "Nothing pushes into external systems until a human reviews and approves the proposed action.",
              ],
            ].map(([title, copy]) => (
              <div key={title} className="rounded-3xl border border-page-border-light bg-page-surface-hover p-6">
                <p className="text-sm font-semibold text-page-primary">{title}</p>
                <p className="mt-3 text-sm leading-6 text-page-slate-dark">{copy}</p>
              </div>
            ))}
          </div>
        </SiteContainer>
      </section>

      <section className="pb-24 pt-8 lg:pb-28">
        <SiteContainer>
          <div className="rounded-[32px] bg-page-navy-dark px-8 py-12 text-white lg:px-12">
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/60">
                  Ready to see it live
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Create a workspace, connect the first tool, and see your Spine take shape.
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-7 text-white/75">
                  Start with one workspace, one connected tool, and one approval-controlled AI
                  brief. Then grow into role-shaped workspaces, richer context, and governed action.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <PrimaryLinkButton to="/signup">Create workspace</PrimaryLinkButton>
                <SecondaryLinkButton to="/demo">Take the 5-minute tour</SecondaryLinkButton>
              </div>
            </div>
          </div>
        </SiteContainer>
      </section>
    </div>
  );
}
