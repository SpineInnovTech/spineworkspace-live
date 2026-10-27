import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { LAUNCH_SOLUTIONS, launchSolutionOrigin } from "@/lib/launch-solutions";
import { domainDoorContent } from "@/lib/domain-door-content";

const GROUPS = [
  { title: "Customer & revenue", ids: ["account-success", "technical-account-success", "sales", "revops"] },
  { title: "Delivery & growth", ids: ["support", "service", "productengineering", "content", "marketing"] },
  { title: "Business & personal", ids: ["operations", "ops", "founderops", "finance", "humanresources", "legal", "personal"] },
];

export function SolutionsOverviewPage() {
  return <ProductFrame>
    <section className="border-b border-[#D6E8F8] bg-[#EBF7FF] pt-28 pb-12 sm:pt-32" aria-labelledby="solutions-title">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0055B8]">Solutions</p>
        <h1 id="solutions-title" className="mt-3 text-3xl font-semibold tracking-tight text-[#032D60] sm:text-4xl">Choose your workbench.</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4E607A]">Explore your domain’s features and workbench, then sign in or create your account.</p>
      </div>
    </section>
    {GROUPS.map((group, index) => <section key={group.title} className="border-b border-[#D6E8F8] py-12 sm:py-16" aria-labelledby={`solution-group-${index}`}>
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <h2 id={`solution-group-${index}`} className="mb-6 text-2xl font-semibold text-[#032D60]">{group.title}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {group.ids.map((id) => LAUNCH_SOLUTIONS.find((solution) => solution.id === id)!).map((solution) => {
            const href = `${launchSolutionOrigin(solution)}/`;
            return <article key={solution.id} className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[#D6E8F8] bg-white p-6">
              <div><h3 className="text-lg font-semibold text-[#032D60]">{solution.navLabel}</h3><p className="mt-1 break-words text-xs text-[#526479]">{solution.hostLabel}.spineworkspace.com</p></div>
              <p className="text-sm leading-relaxed text-[#4E607A]">{domainDoorContent(solution.id).hero.description}</p>
              <div className="mt-auto flex flex-wrap items-center gap-5 pt-2">
                <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#0055B8] hover:underline" href={href}>Explore {solution.navLabel}<ArrowRight size={15} aria-hidden="true" /></Link>
                <Link className="inline-flex min-h-11 items-center text-sm text-[#526479] underline" href={`${href}#pricing`}>Pricing</Link>
              </div>
            </article>;
          })}
        </div>
      </div>
    </section>)}
    <ClaimNote />
  </ProductFrame>;
}
