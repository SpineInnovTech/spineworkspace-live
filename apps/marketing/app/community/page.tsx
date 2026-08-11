import { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { FinalCTA } from "@/components/final-cta";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import { Github, MessageSquare, BookOpen, Video } from "lucide-react";

export const metadata: Metadata = {
  title: "Community | IntegrateWise",
  description:
    "Join the IntegrateWise community — connect with builders, share ideas, and shape the product.",
  alternates: { canonical: "/community" },
};

const communityLinks = [
  {
    icon: <Github className="w-6 h-6" />,
    title: "GitHub",
    description: "Star the repo, report issues, and contribute.",
    href: "https://github.com/integratewise/integratewise-live",
  },
  {
    icon: <MessageSquare className="w-6 h-6" />,
    title: "Discord",
    description: "Join the community chat for real-time discussion.",
    href: "#",
  },
  {
    icon: <BookOpen className="w-6 h-6" />,
    title: "Blog",
    description: "Read about product updates, architecture, and vision.",
    href: "/blog",
  },
  {
    icon: <Video className="w-6 h-6" />,
    title: "YouTube",
    description: "Watch demos, tutorials, and product walkthroughs.",
    href: "#",
  },
];

export default function CommunityPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://integratewise.ai" },
          { name: "Community", url: "https://integratewise.ai/community" },
        ]}
      />
      <Header />
      <main className="min-h-screen bg-background">
        <section className="px-6 py-24 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Community
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Connect with builders, share ideas, and shape the future of
              connected work.
            </p>
          </div>
        </section>

        <section className="px-6 pb-24 lg:px-8">
          <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-6">
            {communityLinks.map((link) => (
              <a
                key={link.title}
                href={link.href}
                className="p-6 rounded-xl border bg-card hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
                  {link.icon}
                </div>
                <h3 className="text-lg font-semibold mb-2">{link.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {link.description}
                </p>
              </a>
            ))}
          </div>
        </section>
      </main>
      <FinalCTA />
      <Footer />
    </>
  );
}
