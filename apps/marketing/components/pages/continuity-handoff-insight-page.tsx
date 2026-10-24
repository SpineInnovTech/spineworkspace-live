import { InsightArticle } from "@/components/pages/insight-article";
import { ROUTE_HERO } from "@/lib/route-content";
export function ContinuityHandoffInsightPage() { return <InsightArticle {...{
  "hero": ROUTE_HERO["/insights/continuity-handoff"],
  "category": "Work continuity",
  "byline": "SpineWorkspace",
  "sections": [
    {
      "heading": "Carry the reason",
      "body": [
        "Explain the customer objective and decision behind the task."
      ]
    },
    {
      "heading": "Leave useful evidence",
      "body": [
        "Keep the source references, agreed step and unresolved questions with the handoff."
      ]
    },
    {
      "heading": "Respect the receiving scope",
      "body": [
        "Share only the context the next person or environment is authorized to use."
      ]
    },
    {
      "heading": "Make completion observable",
      "body": [
        "Keep an accepted request, a pending action and a verified outcome distinct."
      ]
    }
  ],
  "closing": "A useful handoff transfers understanding and responsibility, not just an item in a queue.",
  "cta": {
    "label": "Explore Spine Network",
    "href": "/platform/spine-network"
  }
}} />; }
