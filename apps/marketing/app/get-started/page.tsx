import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ProductFrame } from "@/components/product-frame";
import { PageHero } from "@/components/page-hero";
import { MagicCard } from "@/components/ui/magic-card";
import { LAUNCH_SOLUTIONS, launchSolutionByApexPath, launchSolutionHref } from "@/lib/launch-solutions";
import { lensSignUpUrl } from "@/lib/workspace-lenses";
import { ROUTE_HERO } from "@/lib/route-content";
import { SITE_LINKS } from "@/lib/site-links";

import { isSolutionActive } from "@/lib/solution-availability";

const hero = ROUTE_HERO["/get-started"];
export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/get-started" },
};

type EntryParams = Record<string, string | string[] | undefined>;
export default async function GetStartedPage({
  searchParams,
}: {
  searchParams: Promise<EntryParams>;
}) {
  const params = await searchParams;
  const candidate = params.solution ?? params.entry_domain ?? params.workflow ?? params.domain;
  const solution =
    typeof candidate === "string" ? launchSolutionByApexPath(`/solutions/${candidate}`) : null;
  // Only registry-backed destinations may leave marketing; preserve the chosen domain.
  if (solution) redirect(isSolutionActive(solution.id) ? lensSignUpUrl(solution.hostLabel) : `${launchSolutionHref(solution)}#waitlist`);

  return (
    <ProductFrame>
      <PageHero
        badge="Get started"
        headline="Your team. Your workspace."
        subhead="Start with Account Success, or join the waitlist for another team."
      />
      <section className="px-5 pb-20 sm:px-8" aria-label="Choose your workspace">
        <div className="mx-auto max-w-[1180px]">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {LAUNCH_SOLUTIONS.map((item) => (
              <MagicCard key={item.id} innerClassName="p-0">
                <a
                  href={isSolutionActive(item.id) ? lensSignUpUrl(item.hostLabel) : `${launchSolutionHref(item)}#waitlist`}
                  className="flex min-h-24 items-center justify-between gap-3 p-5 text-sm font-semibold text-[var(--iw-navy)] focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <span>{item.navLabel}<span className="mt-1 block text-xs font-normal text-[var(--iw-text-muted)]">{isSolutionActive(item.id) ? "Available for design partners" : "Coming soon"}</span></span>
                  <ArrowRight size={17} className="shrink-0 text-[var(--iw-primary)]" aria-hidden />
                </a>
              </MagicCard>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-[var(--iw-text-muted)]">
            Already have an account?{" "}
            <a
              href={`${SITE_LINKS.app}/login`}
              className="inline-flex min-h-11 items-center font-semibold text-[var(--iw-primary-hover)] underline-offset-4 hover:underline"
            >
              Log in
            </a>
          </p>
          <p className="mt-2 text-center text-sm text-[var(--iw-text-muted)]">
            Need help choosing?{" "}
            <a
              href="/contact?topic=evaluation"
              className="inline-flex min-h-11 items-center font-semibold text-[var(--iw-primary-hover)] underline-offset-4 hover:underline"
            >
              Talk to us
            </a>
          </p>
        </div>
      </section>
    </ProductFrame>
  );
}
