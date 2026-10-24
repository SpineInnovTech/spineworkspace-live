import { ProductDetail, type DetailFeature } from "@/components/product-detail";

/** Concise founder revision, 24 October 2026. */
export function SecurityPage() {
  return <ProductDetail {...{
  "path": "/security",
  "sectionTitle": "Access, review and evidence.",
  "features": [
    {
      "title": "Identity and scope",
      "body": "Membership, roles and source permissions shape every view.",
      "icon": "people"
    },
    {
      "title": "Approval before action",
      "body": "Requested operations must satisfy their authorization and policy.",
      "icon": "control"
    },
    {
      "title": "Evidence for review",
      "body": "Keep affected records, rationale and uncertainty available.",
      "icon": "evidence"
    },
    {
      "title": "Separate knowledge boundaries",
      "body": "Personal context and shared knowledge keep distinct permissions.",
      "icon": "context"
    },
    {
      "title": "Source controls remain",
      "body": "Connected hosts and systems retain their own access checks.",
      "icon": "connection"
    },
    {
      "title": "Outcomes stay reviewable",
      "body": "Keep the decision, attempted action and observed result connected.",
      "icon": "continuity"
    }
  ] as DetailFeature[],
  "next": {
    "heading": "Review deployment, privacy and control requirements.",
    "label": "Discuss security",
    "href": "/contact?topic=security"
  },
  "note": {
    "title": "Reporting a concern",
    "body": "Send a high-level summary and contact details. Keep credentials and customer records out of the initial message.",
    "href": "/contact?topic=security-report",
    "label": "Report a concern"
  }
}} />;
}
