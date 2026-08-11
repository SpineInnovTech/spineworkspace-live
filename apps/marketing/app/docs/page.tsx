import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import Link from "next/link";
import { BookOpen, FileText, Code, Shield, Zap, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Documentation | IntegrateWise",
  description:
    "Comprehensive documentation for IntegrateWise — guides, API references, tutorials, and architecture docs.",
  alternates: { canonical: "/docs" },
};

const docSections = [
  {
    icon: <BookOpen className="w-6 h-6" />,
    title: "Getting Started",
    description: "Quick start guides, installation, and first steps.",
    href: "/docs/getting-started",
  },
  {
    icon: <Code className="w-6 h-6" />,
    title: "API Reference",
    description: "Complete API documentation with examples and schemas.",
    href: "/docs/api",
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: "Architecture",
    description: "System architecture, data flow, and design decisions.",
    href: "/docs/architecture",
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: "Integrations",
    description: "Connectors, MCP servers, and third-party integrations.",
    href: "/docs/integrations",
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: "Guides",
    description: "Step-by-step guides for common workflows and use cases.",
    href: "/docs/guides",
  },
  {
    icon: <FileText className="w-6 h-6" />,
    title: "Changelog",
    description: "Latest updates, features, and improvements.",
    href: "/changelog",
  },
];

export default function DocsPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Documentation", url: "https://integratewise.ai/docs" },
        ]}
      />
      <Header />
      <main className="min-h-screen bg-background">
        <section className="px-6 py-24 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Documentation
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Everything you need to build with IntegrateWise — from quick starts
              to advanced architecture.
            </p>
          </div>
        </section>

        <section className="px-6 pb-24 lg:px-8">
          <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {docSections.map((section) => (
              <Link
                key={section.title}
                href={section.href}
                className="p-6 rounded-xl border bg-card hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
                  {section.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{section.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {section.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <FinalCTA />
      <Footer />
    </>
  );
}
