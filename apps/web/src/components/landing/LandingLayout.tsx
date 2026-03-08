import { Outlet } from "react-router";
import React from "react";
import Navigation from "@/components/landing/sections/Navigation";
import Footer from "@/components/landing/sections/Footer";

const fallback = (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="w-10 h-10 border-2 border-[var(--color-iw-accent)] border-t-transparent rounded-full animate-spin" />
  </div>
);

/** Layout for all marketing/landing pages (integratewise.ai content inside web app). */
export function LandingLayout() {
  return (
    <div className="min-h-screen bg-[var(--color-iw-bg)]">
      <Navigation />
      <main id="main-content" tabIndex={-1}>
        <React.Suspense fallback={fallback}>
          <Outlet />
        </React.Suspense>
      </main>
      <Footer />
    </div>
  );
}
