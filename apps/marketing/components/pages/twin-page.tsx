import { ProductDetail, type DetailFeature } from "@/components/product-detail";

/** Concise founder revision, 24 October 2026. */
export function TwinPage() {
  return <ProductDetail {...{
  "path": "/platform/twin",
  "sectionTitle": "Ask. Investigate. Prepare.",
  "features": [
    {
      "title": "Understand what changed",
      "body": "Summarize the relevant records, commitments and open questions.",
      "icon": "context"
    },
    {
      "title": "Prepare the next step",
      "body": "Draft a response, investigation plan or proposal.",
      "icon": "twin"
    },
    {
      "title": "Review before action",
      "body": "Inspect the evidence and uncertainty. Required approvals stay with people.",
      "icon": "control"
    }
  ] as DetailFeature[],
  "next": {
    "heading": "See how a proposal becomes a decision.",
    "label": "View the guided example",
    "href": "/demo"
  },
  "note": {
    "title": "A counterpart within your scope",
    "body": "The Twin uses the context, models and tools your environment permits."
  }
}} />;
}
