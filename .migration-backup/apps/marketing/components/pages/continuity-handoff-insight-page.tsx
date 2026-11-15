import { InsightArticle } from "@/components/pages/insight-article";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /insights/continuity-handoff — Content Master (Refined, 22 Oct 2026),
 * section 22C. Copy verbatim. One H1 per page (26.H).
 */
const hero = ROUTE_HERO["/insights/continuity-handoff"];

export function ContinuityHandoffInsightPage() {
  return (
    <InsightArticle
      hero={hero}
      category="Work continuity"
      byline="SpineWorkspace"
      sections={[
        {
          heading: "What a task transfer leaves out",
          body: [
            "The next person may still need to find the customer objective, the decision already made, the evidence considered and the condition that would count as completion.",
          ],
        },
        {
          heading: "Carry a usable checkpoint",
          body: [
            "A handoff should identify the work, explain the current decision and retain the evidence needed for the next step. It should also make ownership and unresolved questions clear.",
            "That gives the receiving person a basis for taking responsibility.",
          ],
        },
        {
          heading: "Respect the receiving scope",
          body: [
            "The next team or environment may have different permissions. A useful handoff carries the context the recipient is authorized to use, with references that preserve its meaning.",
            "Changing applications or AI hosts should trigger the appropriate access and authority evaluation for that environment.",
          ],
        },
        {
          heading: "Keep the outcome visible",
          body: [
            "A task accepted by another system may still be pending. A completed operation may still leave an account commitment unresolved.",
            "The work history needs enough evidence to distinguish those states and support the next decision.",
          ],
        },
      ]}
      closing="SpineWorkspace treats continuity as part of the work: preserve the permitted context, the judgment already applied and the next responsibility across supported environments."
      cta={{
        label: "Explore Spine Network and continuity",
        href: "/platform/spine-network",
      }}
    />
  );
}
