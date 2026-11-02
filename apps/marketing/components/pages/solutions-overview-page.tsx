import Link from "@/components/marketing-link";
import { ArrowRight, BriefcaseBusiness, HeartHandshake, Layers } from "lucide-react";
import { ProductFrame } from "@/components/product-frame";
import { PageHero } from "@/components/page-hero";
import { MagicCard } from "@/components/ui/magic-card";
import { ClaimNote } from "@/components/product-sections";
import { isSolutionActive } from "@/lib/solution-availability";
import { LAUNCH_SOLUTIONS, launchSolutionHref } from "@/lib/launch-solutions";

const GROUPS = [
  {
    title: "Customer & revenue",
    Icon: HeartHandshake,
    ids: ["account-success", "technical-account-success", "sales", "revops"],
  },
  {
    title: "Delivery & growth",
    Icon: Layers,
    ids: ["support", "service", "productengineering", "content", "marketing"],
  },
  {
    title: "Business & personal",
    Icon: BriefcaseBusiness,
    ids: ["operations", "ops", "founderops", "finance", "humanresources", "legal", "personal"],
  },
];
export function SolutionsOverviewPage() {
  return (
    <ProductFrame>
      <PageHero
        badge="Solutions"
        headline="Your team. Your Workbench."
        subhead="Account Success is open for design partners. Explore what’s planned for other teams."
      />
      <section className="px-5 pb-20 sm:px-8" aria-label="Choose a domain">
        <div className="mx-auto grid max-w-[1180px] items-start gap-5 lg:grid-cols-3">
          {GROUPS.map(({ title, Icon, ids }) => (
            <MagicCard
              key={title}
              className="!border-[var(--iw-border)] !shadow-none"
              innerClassName="p-5 sm:p-6"
            >
              <div className="mb-5 flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#edf4ff] text-[var(--iw-primary)]">
                  <Icon size={20} aria-hidden />
                </span>
                <h2 className="text-base font-semibold text-[#21374f]">{title}</h2>
              </div>
              <div className="divide-y divide-[#edf1f6]">
                {ids
                  .map((id) => LAUNCH_SOLUTIONS.find((s) => s.id === id)!)
                  .map((solution) => (
                    <Link
                      key={solution.id}
                      href={launchSolutionHref(solution)}
                      className="group flex min-h-16 items-center justify-between gap-3 py-3 text-sm font-medium text-[#52677f] transition hover:text-[var(--iw-primary)]"
                    >
                      <span>{solution.navLabel}<span className="mt-1 block text-xs font-normal">{isSolutionActive(solution.id) ? "Available for design partners" : "Coming soon"}</span></span>
                      <ArrowRight
                        size={15}
                        className="shrink-0 text-[#9baabd] transition group-hover:translate-x-1 group-hover:text-[var(--iw-primary)]"
                        aria-hidden
                      />
                    </Link>
                  ))}
              </div>
            </MagicCard>
          ))}
        </div>
      </section>
      <ClaimNote />
    </ProductFrame>
  );
}
