import { InsightArticle } from "@/components/pages/insight-article";
import { ROUTE_HERO } from "@/lib/route-content";
export function AccountReviewInsightPage() { return <InsightArticle {...{
  "hero": ROUTE_HERO["/insights/account-review"],
  "category": "Account Success",
  "byline": "SpineWorkspace",
  "sections": [
    {
      "heading": "Choose the decision",
      "body": [
        "Start with what the review must resolve: an overdue promise, a recovery step or a changed customer goal."
      ]
    },
    {
      "heading": "Bring the evidence",
      "body": [
        "Connect the relevant CRM history, support issues and conversations. Keep gaps visible."
      ]
    },
    {
      "heading": "Examine the proposal",
      "body": [
        "Ask the Twin for a summary and follow-up options. Inspect sources and challenge the interpretation."
      ]
    },
    {
      "heading": "Leave a checkpoint",
      "body": [
        "Record the decision, owner and next step. Track the result separately from the request."
      ]
    }
  ],
  "closing": "A better review starts from a decision and leaves the next person a useful checkpoint.",
  "cta": {
    "label": "Explore Account Success",
    "href": "/solutions/account-success"
  }
}} />; }
