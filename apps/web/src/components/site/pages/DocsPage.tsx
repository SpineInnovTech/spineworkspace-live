import { BookOpen, Cable, Code2, Layers, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router";
import { SectionHeading, SiteContainer } from "../SitePrimitives";

export function DocsPage() {
  return (
    <div className="bg-page-surface-grey py-14 lg:py-18">
      <SiteContainer>
        <SectionHeading
          eyebrow="Documentation"
          title="Concepts, guides, and APIs for working with the Spine, workspaces, and governed AI."
          description="Start with the operating model, then move into connection guides, flow patterns, governance, and API entry points."
        />

        <DocsSection
          title="Core concepts"
          description="The foundation of the product model."
          items={[
            {
              icon: Layers,
              title: "The Spine",
              copy: "The single source of truth and unified intelligence layer across structured truth, contextual evidence, and governed AI.",
              href: "/architecture",
            },
            {
              icon: BookOpen,
              title: "Workspaces",
              copy: "Department-shaped L1 views with one universal L2 intelligence layer underneath.",
              href: "/workspace",
            },
            {
              icon: Sparkles,
              title: "Intelligence loop",
              copy: "Signal -> Think -> Govern -> HITL -> Act, all grounded in the Spine.",
              href: "/platform",
            },
            {
              icon: Cable,
              title: "Flows A, B, and C",
              copy: "Structured truth, unstructured context, and AI-originated knowledge move through different trust paths.",
              href: "/architecture",
            },
          ]}
        />

        <DocsSection
          title="Get started"
          description="The fastest path to a working first workspace."
          items={[
            {
              icon: Cable,
              title: "Connect your first tool",
              copy: "Start with email, chat, CRM, or support and let the onboarding flow route it into the right path.",
              href: "/signup",
            },
            {
              icon: Layers,
              title: "Set up your first workspace",
              copy: "Pick the role or team shape, define the schema, and build the first version of the Spine.",
              href: "/signup",
            },
            {
              icon: Sparkles,
              title: "Create your first signal and approval",
              copy: "See how context-aware AI prepares a brief and waits for human review before any action.",
              href: "/demo",
            },
          ]}
        />

        <DocsSection
          title="Guides"
          description="Practical references for rollout and operations."
          items={[
            {
              icon: Cable,
              title: "Tool connection guides",
              copy: "Connectors by category across CRM, support, chat, docs, files, and AI systems.",
              href: "/integrations",
            },
            {
              icon: Layers,
              title: "Flow examples",
              copy: "Understand how structured systems, documents, and AI sessions enter and update the system.",
              href: "/architecture",
            },
            {
              icon: ShieldCheck,
              title: "Governance and approvals",
              copy: "Configure approval-first execution, policies, and human-in-the-loop checkpoints.",
              href: "/security",
            },
          ]}
        />

        <section className="mt-10 rounded-[32px] border border-page-border-light bg-white p-8 shadow-sm lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-page-primary">
                API and webhooks
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-page-navy-dark">
                REST API and webhook entry points start from the gateway.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-page-slate">
                The public API surface is fronted through the gateway, while internal bindings route
                to workflow, connector, pipeline, intelligence, and knowledge services.
              </p>
            </div>
            <div className="rounded-3xl bg-page-navy-dark p-6 text-white">
              <div className="inline-flex rounded-2xl bg-white/10 p-3">
                <Code2 className="h-5 w-5" />
              </div>
              <p className="mt-5 text-lg font-semibold">Entry points</p>
              <div className="mt-4 space-y-3 text-sm text-white/75">
                <a
                  href="https://gateway.integratewise.ai"
                  className="block rounded-2xl border border-white/10 bg-white/5 px-4 py-3 hover:bg-white/10"
                >
                  gateway.integratewise.ai
                </a>
                <Link
                  to="/contact"
                  className="block rounded-2xl border border-white/10 bg-white/5 px-4 py-3 hover:bg-white/10"
                >
                  Request implementation or API support
                </Link>
              </div>
            </div>
          </div>
        </section>
      </SiteContainer>
    </div>
  );
}

function DocsSection({
  title,
  description,
  items,
}: {
  title: string;
  description: string;
  items: Array<{
    icon: typeof Layers;
    title: string;
    copy: string;
    href: string;
  }>;
}) {
  return (
    <section className="mt-10 rounded-[32px] border border-page-border-light bg-white p-8 shadow-sm lg:p-10">
      <div className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-page-navy-dark">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-page-slate">{description}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {items.map((item) => (
          <Link
            key={item.title}
            to={item.href}
            className="rounded-3xl border border-page-border-light bg-page-surface-hover p-6 transition-colors hover:bg-white"
          >
            <div className="inline-flex rounded-2xl bg-page-primary/10 p-3 text-page-primary">
              <item.icon className="h-5 w-5" />
            </div>
            <p className="mt-5 text-lg font-semibold text-page-navy-dark">{item.title}</p>
            <p className="mt-2 text-sm leading-6 text-page-slate">{item.copy}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
