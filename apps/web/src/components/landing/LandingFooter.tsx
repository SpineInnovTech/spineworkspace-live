import { Link } from "react-router";
import { Logo } from "./Logo";

const PRODUCT = [
  { to: "/product", label: "Product" },
  { to: "/architecture", label: "Architecture" },
  { to: "/integrations", label: "Integrations" },
  { to: "/pricing", label: "Pricing" },
];

const SYSTEM = [
  { to: "/docs", label: "Documentation" },
  { to: "/docs/api", label: "API Reference" },
  { to: "/docs/schema", label: "Schema" },
];

const LEGAL = [
  { to: "/legal/privacy", label: "Privacy" },
  { to: "/legal/terms", label: "Terms" },
  { to: "/contact", label: "Contact" },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <Logo className="text-lg" />
            <p className="text-sm text-muted-foreground mt-2 max-w-[200px]">
              Knowledge Workspace over the Spine, empowered by AI.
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
            <h4 className="font-semibold text-foreground mb-3">System</h4>
            <ul className="space-y-2">
              {SYSTEM.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="text-sm text-muted-foreground hover:text-foreground">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-3">Legal</h4>
            <ul className="space-y-2">
              {LEGAL.map(({ to, label }) => (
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
