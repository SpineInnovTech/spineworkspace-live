"use client";

import { ExecutiveDashboardLayout } from "../_shared/ExecutiveDashboardLayout";

export function RetailContent() {
  return (
    <ExecutiveDashboardLayout
      role="Retail & Ecommerce"
      headline="Inventory, omnichannel orders, and returns unified."
      subheadline="Bridge Shopify, Amazon, ERP warehouses, and customer support touchpoints into one real-time operational picture."
      ctaLabel="See it with your data →"
      accentColor="rgba(236,72,153,0.5)"
      beforeAfter={[
        {
          label: "Omnichannel inventory",
          before: "Overselling across channels due to batch syncing delays.",
          after:
            "Real-time unified inventory tracking across all storefronts and fulfillment centers.",
        },
        {
          label: "Return velocity",
          before:
            "Returns and refunds processed in isolation from customer sentiment and product feedback.",
          after:
            "Return reasons categorized by AI and surfaced immediately to product and vendor teams.",
        },
        {
          label: "Promotional margin",
          before:
            "Promotions launched without understanding warehouse holding costs or carrier surcharges.",
          after: "True net margin visibility accounting for logistics, returns, and discounts.",
        },
        {
          label: "Customer experience",
          before: "Repetitive order status inquiries overwhelming customer support queues.",
          after: "Proactive delivery notifications and instant resolution workflows.",
        },
      ]}
      dashboardCards={[
        {
          title: "Omnichannel Order Command",
          desc: "Live order velocity, shipping fulfillment rates, and delivery tracking across all retail channels.",
        },
        {
          title: "Inventory & Allocation Hub",
          desc: "Cross-warehouse stock levels, reorder alerts, and safety stock buffers updated in real time.",
        },
        {
          title: "Returns & Refund Sentinel",
          desc: "Automated return reason clustering, RMA processing, and vendor chargeback tracking.",
        },
        {
          title: "Net Margin Analytics",
          desc: "Channel-level gross margins, shipping costs, and advertising efficiency metrics.",
        },
      ]}
    />
  );
}
