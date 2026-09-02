"use client";

import { Suspense, useEffect } from "react";
import { Hero } from "./landing/hero";
import { TrustedBy } from "./landing/trusted-by";
import { HowItWorks } from "./landing/how-it-works";
import { Workbenches } from "./landing/workbenches";
import { Features } from "./landing/features";
import { FooterCTA } from "./landing/footer-cta";

function ScrollRevealProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal");
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("revealed");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return <>{children}</>;
}

export function LandingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <ScrollRevealProvider>
        <div className="w-full">
          <Hero />
          <TrustedBy />
          <HowItWorks />
          <Workbenches />
          <Features />
          <FooterCTA />
        </div>
      </ScrollRevealProvider>
    </Suspense>
  );
}
