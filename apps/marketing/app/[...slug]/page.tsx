import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";

interface RoutePageProps {
  params: Promise<{ slug: string[] }>;
}

// Simple static pages for platform, pricing, contact, etc.
const staticPages: Record<string, { title: string; description: string; content: string }> = {
  platform: {
    title: "Platform — Spine Workspace",
    description: "The platform that powers your self-organizing workspace.",
    content: "platform",
  },
  pricing: {
    title: "Pricing — Spine Workspace",
    description: "Simple, transparent pricing for every team size.",
    content: "pricing",
  },
  security: {
    title: "Security — Spine Workspace",
    description: "Enterprise-grade security built in from the start.",
    content: "security",
  },
  contact: {
    title: "Contact — Spine Workspace",
    description: "Get in touch with our team.",
    content: "contact",
  },
  about: {
    title: "About — Spine Workspace",
    description: "Learn about IntegrateWise and our mission.",
    content: "about",
  },
};

export async function generateMetadata({ params }: RoutePageProps): Promise<Metadata> {
  const { slug } = await params;
  const pageKey = slug[0];

  const page = staticPages[pageKey];
  if (page) {
    return {
      title: page.title,
      description: page.description,
    };
  }

  return {
    title: "Spine Workspace",
    description: "The self-organizing workspace for connected work.",
  };
}

export default async function RoutePage({ params }: RoutePageProps) {
  const { slug } = await params;
  const pageKey = slug[0];

  // Handle static pages
  const page = staticPages[pageKey];
  if (page) {
    // These pages have their own dedicated components
    if (pageKey === "platform") {
      const { PlatformHero, PlatformFeatures, PlatformCTA } =
        await import("@/components/platform-hero");
      return (
        <>
          <Navigation />
          <main>
            <PlatformHero />
            <PlatformFeatures />
            <PlatformCTA />
          </main>
          <Footer />
        </>
      );
    }

    if (pageKey === "pricing") {
      const { PricingSection } = await import("@/components/pricing-section");
      return (
        <>
          <Navigation />
          <main>
            <PricingSection />
          </main>
          <Footer />
        </>
      );
    }
  }

  // Handle solutions
  if (pageKey === "solutions") {
    const { SolutionsHero, SolutionsGrid, SolutionsCTA } =
      await import("@/components/solutions-hero");
    return (
      <>
        <Navigation />
        <main>
          <SolutionsHero />
          <SolutionsGrid />
          <SolutionsCTA />
        </main>
        <Footer />
      </>
    );
  }

  // Default fallback - redirect to home
  notFound();
}
