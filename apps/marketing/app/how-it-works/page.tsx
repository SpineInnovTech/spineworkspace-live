import type { Metadata } from "next";

import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, HowToUse } from "@/components/product-sections";

export const metadata: Metadata = {
  title: "How it works — SpineWorkspace",
  description:
    "Sign in through the lens you work in. Land in My Work. Discovery reads the host. The Twin prepares. A person grants the scope. The result is verified.",
};

export default function HowItWorksPage() {
  return (
    <ProductFrame>
      <HowToUse id="how-it-works" />
      <ClaimNote />
    </ProductFrame>
  );
}
