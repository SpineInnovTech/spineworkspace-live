import { Link } from "react-router";
import { BrandLogo } from "./BrandLogo";

const productLinks = [
  { to: "/product", label: "Product" },
  { to: "/platform", label: "Platform" },
  { to: "/demo", label: "Demo" },
  { to: "/docs", label: "Docs" },
];

const companyLinks = [
  { to: "/implementations", label: "Implementations" },
  { to: "/contact", label: "Contact" },
  { to: "/security", label: "Security" },
  { to: "/story", label: "Story" },
];

const legalLinks = [
  { to: "/legal/privacy", label: "Privacy" },
  { to: "/legal/terms", label: "Terms" },
  { to: "/legal/security", label: "Security" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-page-border-light bg-page-navy-dark text-white">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_0.8fr_0.8fr_0.8fr]">
          <div>
            <BrandLogo colorVariant="white" />
            <p className="mt-5 max-w-md text-sm leading-7 text-white/70">
              The knowledge workspace empowered by AI and the Spine. Connect tools, shape a live
              SSOT, receive proactive signals, and keep every action approval-controlled.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/signup"
                className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-page-navy-dark"
              >
                Create workspace
              </Link>
              <Link
                to="/demo"
                className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Watch demo
              </Link>
            </div>
          </div>

          <FooterColumn title="Product" links={productLinks} />
          <FooterColumn title="Company" links={companyLinks} />
          <FooterColumn title="Legal" links={legalLinks} />
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-white/55 md:flex-row md:items-center md:justify-between">
          <p>IntegrateWise LLP · Knowledge Workspace Empowered by AI and the Spine</p>
          <p>AI Thinks in Context — and Waits for Approval</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: Array<{ to: string; label: string }>;
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-white/60">{title}</h3>
      <ul className="mt-5 space-y-3">
        {links.map((link) => (
          <li key={link.to}>
            <Link className="text-sm text-white/75 transition-colors hover:text-white" to={link.to}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
