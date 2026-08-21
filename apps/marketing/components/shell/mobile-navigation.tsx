/**
 * Mobile Navigation Component
 * 
 * This component provides the mobile slide-out navigation menu.
 */

"use client";

import Link from "next/link";
import { useEffect } from "react";
import type { NavigationConfig, NavLink, NavButton, NavDropdown } from "../../config/navigation";

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
  navigationConfig: NavigationConfig;
  logoConfig: NavigationConfig["logo"];
  isActive: (href: string, activePattern?: string) => boolean;
}

export function MobileNavigation({
  isOpen,
  onClose,
  navigationConfig,
  logoConfig,
  isActive,
}: MobileNavigationProps) {
  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Close menu on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Mobile Menu */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-[#100f0d] shadow-2xl md:hidden">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-[#2a2825]">
            <img
              src={logoConfig.src}
              alt={logoConfig.alt}
              className="h-8 w-auto"
            />
            <button
              onClick={onClose}
              className="p-2 rounded-md border border-[#3a3632] text-[#f5efe6] hover:bg-[#2a2825] transition-colors"
              aria-label="Close menu"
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
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Navigation Content */}
          <div className="flex-1 overflow-y-auto">
            <nav className="p-4 space-y-6">
              {/* Main Links */}
              <div className="space-y-4">
                <p className="text-xs font-semibold text-[#a09a90] uppercase tracking-wider">
                  Main
                </p>
                {navigationConfig.mainLinks.map((link) => (
                  <MobileNavLink
                    key={link.href}
                    link={link}
                    isActive={isActive(link.href, link.activePattern)}
                    onClick={onClose}
                  />
                ))}
              </div>

              {/* Dropdowns as expanded sections */}
              {navigationConfig.dropdowns.map((dropdown) => (
                <div key={dropdown.label} className="space-y-4">
                  <p className="text-xs font-semibold text-[#a09a90] uppercase tracking-wider">
                    {dropdown.label}
                  </p>
                  {dropdown.links.map((link) => (
                    <MobileNavLink
                      key={link.href}
                      link={link}
                      isActive={isActive(link.href, link.activePattern)}
                      onClick={onClose}
                    />
                  ))}
                </div>
              ))}

              {/* Right Links */}
              {navigationConfig.rightLinks.length > 0 && (
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-[#a09a90] uppercase tracking-wider">
                    Links
                  </p>
                  {navigationConfig.rightLinks.map((link) => (
                    <MobileNavLink
                      key={link.href}
                      link={link}
                      isActive={isActive(link.href, link.activePattern)}
                      onClick={onClose}
                    />
                  ))}
                </div>
              )}
            </nav>
          </div>

          {/* Buttons */}
          <div className="p-4 border-t border-[#2a2825] space-y-3">
            {navigationConfig.buttons.map((button) => (
              <Link
                key={button.href}
                href={button.href}
                className={`block w-full text-center px-4 py-3 rounded-md text-sm font-medium transition-colors ${
                  button.variant === "primary"
                    ? "bg-[#f5efe6] text-[#100f0d] hover:bg-[#e5dfd0]"
                    : button.variant === "secondary"
                    ? "bg-[#2a2825] text-[#f5efe6] hover:bg-[#3a3632]"
                    : "border border-[#3a3632] text-[#f5efe6] hover:bg-[#2a2825]"
                }`}
                onClick={onClose}
                target={button.external ? "_blank" : undefined}
                rel={button.external ? "noopener noreferrer" : undefined}
              >
                {button.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// Mobile Navigation Link Component
interface MobileNavLinkProps {
  link: NavLink;
  isActive: boolean;
  onClick: () => void;
}

function MobileNavLink({ link, isActive, onClick }: MobileNavLinkProps) {
  return (
    <Link
      href={link.href}
      className={`block px-4 py-3 rounded-md text-sm font-medium transition-colors ${
        isActive
          ? "bg-[#2a2825] text-[#f5efe6]"
          : "text-[#a09a90] hover:bg-[#1a1816] hover:text-[#f5efe6]"
      }`}
      onClick={onClick}
      target={link.external ? "_blank" : undefined}
      rel={link.external ? "noopener noreferrer" : undefined}
    >
      {link.label}
    </Link>
  );
}
