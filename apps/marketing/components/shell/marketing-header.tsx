/**
 * Marketing Header Component
 * 
 * This component provides the header navigation for all marketing sites.
 * It adapts its appearance and links based on the site kind (firm, product, solution).
 */

"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { getNavigationConfig, type NavigationConfig } from "../../config/navigation";
import { type SiteKind } from "../../config/sites";
import { useState, useEffect } from "react";
import { AnnouncementBar } from "./announcement-bar";
import { MobileNavigation } from "./mobile-navigation";

interface MarketingHeaderProps {
  siteKind: SiteKind;
  solutionId?: string;
}

export function MarketingHeader({ siteKind, solutionId }: MarketingHeaderProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Get navigation config based on site kind
  const navigationConfig = solutionId
    ? getNavigationConfig("solution")
    : getNavigationConfig(siteKind);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Determine logo based on site kind
  const logoConfig = navigationConfig.logo;

  // Check if a link is active
  const isActive = (href: string, activePattern?: string) => {
    if (activePattern) {
      const pattern = new RegExp(activePattern);
      return pattern.test(pathname);
    }
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <header className="sticky top-0 z-50">
      {/* Announcement Bar */}
      <AnnouncementBar />

      {/* Main Header */}
      <div
        className={`bg-[#100f0d]/95 backdrop-blur-sm border-b border-[#2a2825] transition-all duration-300 ${
          isScrolled ? "shadow-lg" : ""
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href={logoConfig.href} className="flex-shrink-0">
              <img
                src={logoConfig.src}
                alt={logoConfig.alt}
                width={logoConfig.width || 150}
                height={logoConfig.height || 32}
                className="h-8 w-auto"
              />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              {/* Main Links */}
              {navigationConfig.mainLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors ${
                    isActive(link.href, link.activePattern)
                      ? "text-[#f5efe6]"
                      : "text-[#a09a90] hover:text-[#f5efe6]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {/* Dropdown Menus */}
              {navigationConfig.dropdowns.map((dropdown) => (
                <DropdownMenu
                  key={dropdown.label}
                  label={dropdown.label}
                  links={dropdown.links}
                  isActive={dropdown.links.some((l) => isActive(l.href, l.activePattern))}
                />
              ))}
            </nav>

            {/* Right Side Links and Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              {navigationConfig.rightLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-[#a09a90] hover:text-[#f5efe6] transition-colors"
                >
                  {link.label}
                </Link>
              ))}

              {navigationConfig.buttons.map((button) => (
                <Link
                  key={button.href}
                  href={button.href}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    button.variant === "primary"
                      ? "bg-[#f5efe6] text-[#100f0d] hover:bg-[#e5dfd0]"
                      : button.variant === "secondary"
                      ? "bg-[#2a2825] text-[#f5efe6] hover:bg-[#3a3632]"
                      : "border border-[#3a3632] text-[#f5efe6] hover:bg-[#2a2825]"
                  }`}
                  target={button.external ? "_blank" : undefined}
                  rel={button.external ? "noopener noreferrer" : undefined}
                >
                  {button.label}
                </Link>
              ))}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-md border border-[#3a3632] text-[#f5efe6] hover:bg-[#2a2825] transition-colors"
              aria-label="Open menu"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <MobileNavigation
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navigationConfig={navigationConfig}
        logoConfig={logoConfig}
        isActive={isActive}
      />
    </header>
  );
}

// Dropdown Menu Component
interface DropdownMenuProps {
  label: string;
  links: Array<{ label: string; href: string; external?: boolean }>;
  isActive: boolean;
}

function DropdownMenu({ label, links, isActive }: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center text-sm font-medium transition-colors ${
          isActive ? "text-[#f5efe6]" : "text-[#a09a90] hover:text-[#f5efe6]"
        }`}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {label}
        <svg
          className={`ml-1 h-4 w-4 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-48 bg-[#1a1816] border border-[#3a3632] rounded-md shadow-lg py-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block px-4 py-2 text-sm text-[#f5efe6] hover:bg-[#2a2825] transition-colors"
              onClick={() => setIsOpen(false)}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
