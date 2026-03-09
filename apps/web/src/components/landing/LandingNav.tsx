import { Link, useLocation } from "react-router";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { DEMO_CALENDLY_URL } from "@/lib/app-urls";

const NAV_LINKS = [
  { to: "/platform", label: "Platform" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/use-cases", label: "Use Cases" },
  { to: "/integrations", label: "Integrations" },
  { to: "/pricing", label: "Pricing" },
];

export function LandingNav() {
  const loc = useLocation();
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto px-4 h-14 flex items-center justify-between">
        <Logo />
        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                loc.pathname === to ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" asChild>
            <Link to={"/app"}>Sign in</Link>
          </Button>
          <Button asChild>
            <a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">Book Demo</a>
          </Button>
        </div>
      </div>
    </header>
  );
}
