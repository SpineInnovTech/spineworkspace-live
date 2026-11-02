import Link from "@/components/marketing-link";
import {
  ArrowRight,
  Check,
  GitBranch,
  Layers,
  LayoutDashboard,
  Network,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";
import { BorderBeam } from "@/components/ui/border-beam";
import { ContextVisual, ReviewVisual } from "@/components/marketing/context-visual";
import { LAUNCH_SOLUTIONS, launchSolutionHref } from "@/lib/launch-solutions";

export function SectionIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-9 max-w-2xl">
      <p className="mb-3 text-xs font-semibold tracking-widest text-[var(--iw-primary)] uppercase">
        {eyebrow}
      </p>
      <h2 className="text-balance text-3xl font-semibold leading-tight tracking-[-0.04em] text-[var(--iw-navy)] sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#5e6e83] sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}

export function FeatureBento() {
  return (
    <section className="px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1180px]">
        <SectionIntro
          eyebrow="Built around your work"
          title="Less rebuilding context. More moving forward."
        />
        <BentoGrid className="lg:grid-cols-3">
          <BentoCard
            name="Your context, connected."
            description="Bring permitted records and conversations into one business story."
            href="/platform/fabric"
            cta="Explore Fabric"
            Icon={Network}
            className="lg:col-span-2 !border-[var(--iw-border)] !shadow-none"
          >
            <ContextVisual />
          </BentoCard>
          <BentoCard
            name="You stay in control."
            description="Twin prepares the next step. You review what happens."
            href="/platform/twin"
            cta="Meet your Twin"
            Icon={Sparkles}
            className="!border-[var(--iw-border)] !shadow-none"
          >
            <ReviewVisual />
          </BentoCard>
          <BentoCard
            name="A view for your role."
            description="The work, evidence and decisions that belong together."
            href="/platform/workbench"
            cta="Explore Workbench"
            Icon={LayoutDashboard}
            className="!border-[var(--iw-border)] !shadow-none"
          >
            <div className="mt-4 overflow-hidden rounded-xl border border-[#e1e8f1]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/workbench/account-success/workspace-setup.png"
                width={1440}
                height={1000}
                alt="Actual Account Success workspace setup with a sample organization"
                className="h-auto w-full"
                loading="lazy"
              />
              <p className="border-t bg-white px-3 py-2 text-xs text-[var(--iw-text-muted)]">Actual application · Sample workspace</p>
            </div>
          </BentoCard>
          <BentoCard
            name="The result matters."
            description="Keep proposals, approvals and verified outcomes distinct."
            href="/platform/runtime"
            cta="Explore Runtime"
            Icon={ShieldCheck}
            className="!border-[var(--iw-border)] !shadow-none"
          >
            <div
              className="mt-5 flex items-center gap-2 rounded-xl bg-[#f6f8fc] p-4"
              aria-label="Propose, review, verify"
            >
              {["Propose", "Review", "Verify"].map((label, i) => (
                <div
                  key={label}
                  className="flex flex-1 flex-col items-center gap-2 text-[10px] text-[#5e6e83]"
                >
                  <span
                    className={`flex size-8 items-center justify-center rounded-full ${i === 1 ? "bg-[#e2edff] text-[var(--iw-primary)]" : "border border-[#e1e7ef] bg-white"}`}
                  >
                    {i === 2 ? (
                      <Check size={13} />
                    ) : i === 1 ? (
                      <ShieldCheck size={13} />
                    ) : (
                      <GitBranch size={13} />
                    )}
                  </span>
                  {label}
                </div>
              ))}
            </div>
          </BentoCard>
          <BentoCard
            name="Pick up where you left off."
            description="Carry permitted context across handoffs and compatible hosts."
            href="/platform/spine-network"
            cta="Explore Spine Network"
            Icon={Layers}
            className="!border-[var(--iw-border)] !shadow-none"
          >
            <div className="mt-5 space-y-2 border-l border-[#d9e5f3] pl-4 text-xs text-[#63748a]">
              {["Decision recorded", "Next step kept in context", "Ready for the next session"].map(
                (x, i) => (
                  <div
                    key={x}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 ${i === 2 ? "bg-[#edf4ff] text-[var(--iw-primary-hover)]" : "bg-[#f8fafc]"}`}
                  >
                    <span className="size-1 rounded-full bg-current" />
                    {x}
                  </div>
                )
              )}
            </div>
          </BentoCard>
        </BentoGrid>
      </div>
    </section>
  );
}

export function SolutionLinks() {
  return (
    <section className="border-y border-[#e8eef5] bg-[#f8fafc] px-5 py-16 sm:px-8">
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionIntro eyebrow="Your team. Your view." title="Start where your work happens." />
          <Link
            href="/solutions"
            className="mb-9 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--iw-primary)]"
          >
            All solutions
            <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {LAUNCH_SOLUTIONS.map((solution) => (
            <a
              key={solution.id}
              href={launchSolutionHref(solution)}
              className="group flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--iw-border)] bg-white p-4 transition hover:border-[#a2c6f5] hover:shadow-sm sm:flex-nowrap sm:p-5"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#edf4ff] text-[var(--iw-primary)]">
                <LayoutDashboard size={21} />
              </span>
              <div className="min-w-0 basis-full sm:basis-auto">
                <h3 className="text-sm font-semibold text-[#21374f] sm:text-base">{solution.navLabel}</h3>
              </div>
              <ArrowRight
                className="ml-auto hidden shrink-0 text-[#6f8db0] transition group-hover:translate-x-1 sm:block"
                size={18}
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function MarketingClose({
  title = "Make room for the work that matters.",
}: {
  title?: string;
}) {
  return (
    <section className="px-5 py-16 sm:px-8 sm:py-20">
      <div className="relative mx-auto max-w-[1180px] overflow-hidden rounded-3xl border border-[#dce8f7] bg-gradient-to-br from-[#f5f9ff] to-white px-6 py-14 text-center">
        <BorderBeam duration={18} size={150} colorFrom="#a3caff" colorTo="var(--iw-primary)" />
        <h2 className="mx-auto max-w-xl text-balance text-3xl font-semibold leading-tight tracking-[-0.04em] text-[var(--iw-navy)] sm:text-4xl">
          {title}
        </h2>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/get-started"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--iw-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--iw-primary-hover)]"
          >
            Get started
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/demo"
            className="inline-flex min-h-11 items-center rounded-xl border border-[#dbe5ef] bg-white px-5 text-sm font-medium text-[#30455f]"
          >
            Take a product tour
          </Link>
        </div>
      </div>
    </section>
  );
}
