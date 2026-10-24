import { InsightArticle } from "@/components/pages/insight-article";
import { ROUTE_HERO } from "@/lib/route-content";
export function TechnicalEscalationInsightPage() { return <InsightArticle {...{
  "hero": ROUTE_HERO["/insights/technical-escalation"],
  "category": "Technical Account Success",
  "byline": "SpineWorkspace",
  "sections": [
    {
      "heading": "Start with the impact",
      "body": [
        "Identify the customer goal or commitment affected by the technical issue."
      ]
    },
    {
      "heading": "Separate facts from hypotheses",
      "body": [
        "Connect incidents, dependencies and investigation notes. Preserve what is confirmed and what needs evidence."
      ]
    },
    {
      "heading": "Name the next owner",
      "body": [
        "An investigation plan and a customer commitment require different decisions and authority."
      ]
    },
    {
      "heading": "Follow through on both sides",
      "body": [
        "Keep technical resolution and customer communication visible, including unresolved work."
      ]
    }
  ],
  "closing": "The technical issue and the customer outcome belong in the same review.",
  "cta": {
    "label": "Explore Technical Account Success",
    "href": "/solutions/technical-account-success"
  }
}} />; }
