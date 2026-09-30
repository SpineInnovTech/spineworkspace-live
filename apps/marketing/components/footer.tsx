"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t bg-gray-950/80 py-12 md:py-16">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-semibold text-white mb-4">SpineWorkspace</h3>
            <p className="text-white/60 text-sm leading-relaxed">
              The Operational Continuity Platform. One spine. Every operation. Governed.
            </p>
          </div>
          <nav>
            <ul className="space-y-2 text-white/60 text-sm">
              <li>
                <Link href="/product" className="hover:text-white transition-colors">
                  Product
                </Link>
              </li>
              <li>
                <Link href="/platform" className="hover:text-white transition-colors">
                  Platform
                </Link>
              </li>
              <li>
                <Link href="/solutions" className="hover:text-white transition-colors">
                  Solutions
                </Link>
              </li>
              <li>
                <Link href="/integrations" className="hover:text-white transition-colors">
                  Integrations
                </Link>
              </li>
            </ul>
          </nav>
          <nav>
            <ul className="space-y-2 text-white/60 text-sm">
              <li>
                <Link href="/pricing" className="hover:text-white transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/security" className="hover:text-white transition-colors">
                  Security
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-8 pt-8 border-t border-white/008 text-center">
          <p className="text-xs text-white/40">
            &copy; {new Date().getFullYear()} SpineWorkspace, Inc. All rights reserved.
          </p>
          <p className="mt-1 text-xs text-white/40">Reasoning is rented. Continuity is owned.</p>
        </div>
      </div>
    </footer>
  );
}
