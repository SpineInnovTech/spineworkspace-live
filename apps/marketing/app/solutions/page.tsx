import type { Metadata } from "next";

import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, SolutionGrid } from "@/components/product-sections";

export const metadata: Metadata = {
  title: "Solutions — SpineWorkspace",
  description: "One workspace. Sign in through the lens you work in.",
};

export default function SolutionsPage() {
  return (
    <ProductFrame>
      <section className="ws-hero" aria-labelledby="solutions-title">
        <h1 id="solutions-title" className="ws-recognition">
          Sign in through the lens you work in
        </h1>
        <p className="ws-prose">
          Same workspace. Same tenant. The lens is the work you already do. It is not a separate product.
        </p>
      </section>
      <SolutionGrid />
      <ClaimNote />
    </ProductFrame>
  );
}
