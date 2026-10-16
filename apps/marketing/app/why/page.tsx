import type { Metadata } from "next";

import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, Difference, WhyPay, WhyUse } from "@/components/product-sections";

export const metadata: Metadata = {
  title: "Why SpineWorkspace",
  description:
    "Stop rebuilding context every morning. Context you own. AI you rent. Approval in between.",
};

export default function WhyPage() {
  return (
    <ProductFrame>
      <WhyUse />
      <Difference />
      <WhyPay />
      <ClaimNote />
    </ProductFrame>
  );
}
