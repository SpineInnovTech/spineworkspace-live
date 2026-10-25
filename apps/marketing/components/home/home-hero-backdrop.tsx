"use client";

import { DotPattern } from "@/components/ui/dot-pattern";

export function HomeHeroBackdrop() {
  return (
    <DotPattern
      className="mask-[radial-gradient(ellipse_80%_60%_at_50%_0%,#000_48%,transparent_100%)] opacity-80"
      width={20}
      height={20}
      cr={1.2}
    />
  );
}
