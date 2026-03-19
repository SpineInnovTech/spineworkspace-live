import { Hero } from "./Hero";
import { Spine } from "./Spine";
import { Architecture } from "./Architecture";
import { Trust } from "./Trust";
import { Proof } from "./Proof";
import { CTA } from "./CTA";

export function LandingPage() {
  return (
    <main className="min-h-screen">
      <Hero />
      <Spine />
      <Architecture />
      <Trust />
      <Proof />
      <CTA />
    </main>
  );
}

export default LandingPage;
