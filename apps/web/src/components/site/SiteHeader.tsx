import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { BrandLogo } from "./BrandLogo";

const navLinks = [
  { to: "/product", label: "Product" },
  { to: "/demo", label: "Demo" },
  { to: "/docs", label: "Docs" },
  { to: "/implementations", label: "Implementations" },
  { to: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white/88 backdrop-blur-xl" : "bg-white/72 backdrop-blur-lg"
      }`}
      style={{ borderBottom: `1px solid ${scrolled ? "#E8ECF2" : "transparent"}` }}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-6 lg:px-10">
        <Link to="/" className="shrink-0">
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className="text-sm font-medium transition-colors"
                style={{ color: active ? "#1B2544" : "#5F6E93" }}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link to="/app" className="text-sm font-semibold text-page-slate-dark transition-colors hover:text-page-primary">
            Log in
          </Link>
          <Link
            to="/signup"
            className="inline-flex items-center justify-center rounded-full bg-page-primary px-5 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-page-primary-dark"
          >
            Start free workspace
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-page-border-light bg-white text-page-navy-dark lg:hidden"
          onClick={() => setMobileOpen((value) => !value)}
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-page-border-light bg-white px-6 py-5 lg:hidden">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="rounded-2xl px-4 py-3 text-sm font-medium text-page-slate-dark transition-colors hover:bg-page-surface-hover"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 grid gap-2 border-t border-page-border-light pt-4">
              <Link
                to="/app"
                className="rounded-2xl border border-page-border-light px-4 py-3 text-center text-sm font-semibold text-page-navy-dark"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-2xl bg-page-primary px-4 py-3 text-center text-sm font-semibold text-white"
              >
                Start free workspace
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
