"use client";

import { useState } from "react";
import Link from "next/link";
import { X, Menu, ArrowRight } from "lucide-react";

const navLinks = [
  { label: "Documentation", href: "/docs" },
  { label: "API", href: "/resources/api" },
  { label: "Changelog", href: "/resources/changelog" },
  { label: "Blog", href: "/resources/blog" },
  { label: "Case Studies", href: "/resources/case-studies" },
  { label: "Community", href: "/resources/community" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0b0a09]/80 backdrop-blur-md border-b border-[rgba(255,248,235,0.06)]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-[#d4a574] via-[#b8834a] to-[#8b6239] flex items-center justify-center shadow-[0_2px_12px_rgba(212,165,116,0.25)] group-hover:shadow-[0_2px_16px_rgba(212,165,116,0.4)] transition-shadow">
            <span className="font-bold text-black text-sm">S</span>
          </div>
          <div>
            <span className="font-semibold tracking-tight text-[#f5efe6] text-sm">
              Spine Docs
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              className="px-3 py-1.5 text-sm text-[#a89f91] hover:text-[#f5efe6] transition-colors"
              href={link.href}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="https://github.com/integratewise"
            target="_blank"
            rel="noreferrer"
            className="text-sm text-[#a89f91] hover:text-[#f5efe6] transition-colors"
          >
            GitHub
          </Link>
          <Link
            href="https://spineworkspace.com"
            className="inline-flex items-center gap-2 bg-[#d4a574] hover:bg-[#e5b88a] text-black text-sm font-semibold py-2 px-4 rounded transition-colors"
          >
            Launch App <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 text-[#a89f91] hover:text-[#f5efe6]"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#0b0a09] border-b border-[rgba(255,248,235,0.06)]">
          <div className="px-6 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                className="block py-2 text-[#a89f91] hover:text-[#f5efe6] transition-colors"
                href={link.href}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-[rgba(255,248,235,0.06)] space-y-3">
              <Link
                href="https://github.com/integratewise"
                target="_blank"
                rel="noreferrer"
                className="block py-2 text-[#a89f91] hover:text-[#f5efe6] transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                GitHub
              </Link>
              <Link
                href="https://spineworkspace.com"
                className="inline-flex items-center gap-2 bg-[#d4a574] hover:bg-[#e5b88a] text-black text-sm font-semibold py-2.5 px-5 rounded w-full justify-center"
                onClick={() => setMenuOpen(false)}
              >
                Launch App <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
