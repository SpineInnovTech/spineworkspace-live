import { ContextVisual } from "@/components/marketing/context-visual";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /connections — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 09, including the read / do / authorize scope table.
 * Copy verbatim. One H1 per page (section 26.H).
 */
const hero = ROUTE_HERO["/connections"];

const SCOPE = [
  {
    question: "What can be read?",
    confirm: "The records, fields and evidence exposed through the authorized interface.",
  },
  {
    question: "What can be done?",
    confirm: "The supported operations and any difference between read and write access.",
  },
  {
    question: "Who can authorize it?",
    confirm: "The user, organization, source permissions and required approvals.",
  },
] as const;

export function ConnectionsPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} work={<ContextVisual />} />
      <section className="px-5 pb-14 sm:px-8" aria-label="Host connections">
        <div className="mx-auto max-w-[1180px] rounded-2xl border border-[#dce6f1] bg-white p-6 sm:p-8">
          <h2 className="text-center text-xl font-semibold text-[#122d4c]">
            Work with the hosts you already use.
          </h2>
          <div className="mt-7 flex flex-wrap justify-center gap-5 sm:gap-10">
            {[
              { name: "ChatGPT", slug: "openai" },
              { name: "Claude", slug: "anthropic" },
              { name: "GitHub", slug: "github" },
            ].map(({ name, slug }) => (
              <div
                key={slug}
                className="flex min-w-24 flex-col items-center gap-3 text-sm font-medium text-[#526479]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/images/hosts/${slug}.svg`}
                  width={32}
                  height={32}
                  alt=""
                  className="size-8 object-contain"
                />
                {name}
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-[#526479]">
            Available tools and actions follow the access your host exposes.
          </p>
        </div>
      </section>

      <section
        className="ws-home-section relative border-t border-[#D6E8F8] bg-white py-16 sm:py-20"
        aria-labelledby="conn-decision"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-6 max-w-3xl">
            <h2
              id="conn-decision"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]"
            >
              Start with the decision
            </h2>
          </div>
          <p className="ws-prose max-w-3xl text-base sm:text-lg leading-relaxed text-[#3A506B]">
            Identify the work and the context it needs before choosing the access path.
          </p>
        </div>
      </section>

      <section
        className="ws-home-section ws-home-section-soft relative border-t border-[#D6E8F8] bg-[#F0F8FF] py-16 sm:py-20"
        aria-labelledby="conn-authorized"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-6 max-w-3xl">
            <h2
              id="conn-authorized"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]"
            >
              Use existing authorized connections
            </h2>
          </div>
          <p className="ws-prose max-w-3xl text-base sm:text-lg leading-relaxed text-[#3A506B]">
            Where a host exposes an existing connection, SpineWorkspace can use that authorized
            surface. The host keeps the credentials.
          </p>
        </div>
      </section>

      <section
        className="ws-home-section relative border-t border-[#D6E8F8] bg-white py-16 sm:py-20"
        aria-labelledby="conn-scope"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <h2
              id="conn-scope"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]"
            >
              Establish the scope
            </h2>
          </div>
          <div
            className="ws-boundary-grid grid gap-6 sm:grid-cols-3"
            role="list"
            aria-label="Questions to confirm about access scope"
          >
            {SCOPE.map((row) => (
              <MagicCard
                as="article"
                className="ws-boundary-card h-full rounded-2xl border border-[#CBE5FA] bg-white shadow-xs"
                innerClassName="gap-3 p-6 text-left"
                role="listitem"
                key={row.question}
              >
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#006FE8]">
                  CONFIRM
                </span>
                <h3 className="m-0 text-lg font-semibold text-[#082B5E]">{row.question}</h3>
                <p className="m-0 text-sm leading-relaxed text-[#4E607A]">{row.confirm}</p>
              </MagicCard>
            ))}
          </div>
        </div>
      </section>

      <section
        className="ws-home-section ws-home-section-soft relative border-t border-[#D6E8F8] bg-[#F0F8FF] py-16 sm:py-20"
        aria-labelledby="conn-review"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-6 max-w-3xl">
            <h2
              id="conn-review"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]"
            >
              Review your environment with us
            </h2>
          </div>
          <p className="ws-prose max-w-3xl text-base sm:text-lg leading-relaxed text-[#3A506B]">
            Share the business tools, AI hosts and development environments involved in your
            workflow. We can assess the supported access paths, capability scope and constraints.
          </p>
        </div>
      </section>

      <PageFinalCta
        titleId="conn-final"
        title="Discuss your connections."
        actions={[
          { href: "/contact?topic=connections", label: "Discuss your connections" },
          { href: "/get-started", label: "Get started", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
