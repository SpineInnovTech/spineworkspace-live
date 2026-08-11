import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LandingPage } from "@/components/landing-page";

export const metadata: Metadata = {
  title: "IntegrateWise — Your Work, Organized",
  description:
    "IntegrateWise is a self-organizing work environment that connects your applications, organizes incoming activity, presents the work that matters, and gives every user a contextual AI Co-worker.",
  openGraph: {
    title: "Your work arrives organized.",
    description:
      "One adaptive Workbench where every signal is connected, every priority is clear, and your AI Co-worker can take the heavy lifting across your tools.",
  },
};

const navLinks = [
  { label: "Product", href: "#" },
  { label: "How It Works", href: "#" },
  { label: "Spine Network", href: "#" },
  { label: "Solutions", href: "#" },
  { label: "Integrations", href: "#" },
  { label: "Security", href: "#" },
  { label: "Resources", href: "#" },
];

export default function Home() {
  return (
    <div className="w-full">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="font-bold text-base tracking-tight">
            IntegrateWise
          </Link>
          <div className="hidden lg:flex items-center gap-6 text-sm">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/sign-in">Sign In</Link>
            </Button>
            <Button
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              asChild
            >
              <Link href="/sign-up">Activate Workspace</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Landing content */}
      <LandingPage />
    </div>
  );
}
