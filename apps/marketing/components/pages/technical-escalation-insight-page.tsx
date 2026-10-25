import { InsightArticle } from "@/components/pages/insight-article";
import { launchSolutionById, launchSolutionOrigin } from "@/lib/launch-solutions";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /insights/technical-escalation — Content Master (Refined, 22 Oct 2026),
 * section 22B. Copy verbatim. One H1 per page (26.H).
 */
const hero = ROUTE_HERO["/insights/technical-escalation"];

export function TechnicalEscalationInsightPage() {
  return (
    <InsightArticle
      hero={hero}
      category="Technical Account Success"
      byline="SpineWorkspace"
      sections={[
        {
          heading: "Relate the descriptions without losing their evidence",
          body: [
            "Preparing the next decision means relating those descriptions while preserving their evidence and certainty.",
          ],
        },
        {
          heading: "Establish the affected responsibility",
          body: [
            "Identify the customer goal or commitment that may be affected. That relationship gives the technical work a business context and helps the relevant people understand why the next step matters.",
            "The relationship itself needs evidence. A possible impact should remain distinguishable from a confirmed one.",
          ],
        },
        {
          heading: "Preserve the difference between investigation and commitment",
          body: [
            "An AI can help summarize history or prepare an investigation plan from permitted information. A hypothesis still needs investigation. A proposed delivery date still needs an authorized owner before it becomes a customer commitment.",
            "Clear states help the team collaborate without turning an interpretation into an accepted fact.",
          ],
        },
        {
          heading: "Follow through on both sides",
          body: [
            "Technical resolution and customer follow-up may have different owners. The continuing context needs to retain both responsibilities and show which outcomes are still unresolved.",
          ],
        },
      ]}
      closing="SpineWorkspace's Technical Account Success focus brings those questions into a shared review: what is known, what remains uncertain, who can decide and what evidence will confirm the outcome."
      cta={{
        label: "Explore Technical Account Success",
        href: `${launchSolutionOrigin(launchSolutionById("technical-account-success"))}/`,
      }}
    />
  );
}
