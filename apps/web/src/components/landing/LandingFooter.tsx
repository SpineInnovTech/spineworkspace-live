import { Link } from "react-router";
import { Logo } from "./Logo";

const PRODUCT = [
  { to: "/platform", label: "Platform" },
  { to: "/#features", label: "Features" },
  { to: "/integrations", label: "Integrations" },
  { to: "/pricing", label: "Pricing" },
];

const COMPANY = [
  { to: "/story", label: "Story" },
  { to: "/careers", label: "Careers" },
  { to: "/contact", label: "Contact" },
];

const RESOURCES = [
  { to: "/docs", label: "Documentation" },
  { to: "/blog", label: "Blog" },
  { to: "/support", label: "Support" },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <Logo className="text-lg" />
            <p className="text-sm text-muted-foreground mt-2 max-w-[200px]">
              Your tools don&apos;t talk. We make them.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3">Product</h4>
            <ul className="space-y-2">
              {PRODUCT.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-muted-foreground hover:text-foreground">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3">Company</h4>
            <ul className="space-y-2">
              {COMPANY.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-muted-foreground hover:text-foreground">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3">Resources</h4>
            <ul className="space-y-2">
              {RESOURCES.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-muted-foreground hover:text-foreground">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} IntegrateWise. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
