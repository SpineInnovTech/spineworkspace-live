import React, { useState, useEffect } from "react";
import { Layers, ArrowRight, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface NavbarProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

const navItems = [
  { label: "Product", hash: "platform-overview" },
  { label: "Architecture", hash: "architecture" },
  { label: "Features", hash: "features" },
  { label: "How It Works", hash: "platform-overview" },
  { label: "Pricing", hash: "pricing" },
];

export function Navbar({ onNavigate, currentPage }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navigate = (hash: string, signup?: boolean) => {
    setMobileMenuOpen(false);
    if (hash === "app" && signup) {
      window.location.href = `${window.location.origin}/app?signup=1`;
      return;
    }
    window.location.hash = hash;
    onNavigate(hash || "home");
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/90 backdrop-blur-xl shadow-[0_1px_0_0_rgba(0,0,0,0.05)]"
          : "bg-white/90 backdrop-blur-xl shadow-[0_1px_0_0_rgba(0,0,0,0.05)]"
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between h-[64px]">
          {/* Logo */}
          <button
            onClick={() => navigate("home")}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 bg-primary rounded-[10px] flex items-center justify-center group-hover:bg-primary/90 transition-colors shadow-sm">
              <Layers className="w-[18px] h-[18px] text-white" />
            </div>
            <span
              className="text-foreground tracking-[-0.02em]"
              style={{ fontSize: "1.125rem", fontWeight: 600 }}
            >
              IntegrateWise
            </span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => navigate(item.hash)}
                className={`px-4 py-2 rounded-[10px] transition-colors ${
                  currentPage === item.hash
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
                style={{ fontSize: "0.875rem", fontWeight: 500 }}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              onClick={() => navigate("app")}
              className="text-muted-foreground hover:text-foreground px-4 py-2 transition-colors font-medium text-[14px]"
            >
              Log in
            </button>
            <button
              onClick={() => navigate("app", true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2 rounded-[10px] transition-all flex items-center gap-1.5 font-semibold text-[14px]"
            >
              Get started
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="px-5 py-4 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => navigate(item.hash)}
                  className={`block w-full text-left py-2.5 px-3 rounded-lg ${
                    currentPage === item.hash
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground"
                  }`}
                  style={{ fontSize: "0.9375rem", fontWeight: 500 }}
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-3 border-t border-gray-100 mt-3 flex flex-col gap-2">
                <button
                  onClick={() => navigate("app")}
                  className="text-muted-foreground py-2.5 px-3 text-left"
                  style={{ fontSize: "0.9375rem", fontWeight: 500 }}
                >
                  Log in
                </button>
                <button
                  onClick={() => navigate("app", true)}
                  className="bg-primary text-primary-foreground py-2.5 px-3 rounded-lg text-center"
                  style={{ fontWeight: 600 }}
                >
                  Get started free
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
