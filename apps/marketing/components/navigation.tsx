"use client";

import { useState } from "react";
import Link from "next/link";
import { X, Menu } from "lucide-react";

import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

const navLinks = [
  { label: "Product", href: "/product" },
  { label: "How it works", href: "/how-it-works" },
  { label: "Solutions", href: "/solutions" },
  { label: "Trust", href: "/security" },
  { label: "Pricing", href: "/pricing" },
];

const ctaLinks = [
  { label: MARKETING_POSITIONING.signIn.label, href: MARKETING_POSITIONING.signIn.href },
  { label: MARKETING_POSITIONING.access.label, href: MARKETING_POSITIONING.access.href },
];

export function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="navbar border-b bg-black/80 backdrop-blur-sm">
      <div className="navbar-container max-w-7xl mx-auto px-6 py-4">
        <Link className="navbar-logo font-semibold tracking-wider text-white" href="/">
          SPINEWORKSPACE
        </Link>

        <button
          className="navbar-burger bg-white/10 rounded-md p-2 hover:bg-white/15 transition-colors"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-controls="navbar-links"
          aria-expanded={menuOpen}
        >
          <Menu className="h-6 w-6" />
        </button>

        <div
          id="navbar-links"
          className={[
            "navbar-menu",
            "hidden",
            "md:block",
            menuOpen ? "flex" : "hidden",
            "items-center",
            "gap-8",
          ].join(" ")}
        >
          {navLinks.map((link) => (
            <Link
              key={link.label}
              className="navbar-link text-white hover:text-primary/60 transition-colors"
              href={link.href}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div
          id="navbar-links"
          className={[
            "navbar-menu",
            "hidden",
            "md:block",
            menuOpen ? "flex" : "hidden",
            "items-center",
            "gap-8",
          ].join(" ")}
        >
          {ctaLinks.map((link) => (
            <Link key={link.label} className="navbar-cta font-medium text-primary" href={link.href}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
