import { Outlet } from "react-router";
import React from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";

const fallback = (
  <div
    className="min-h-screen flex items-center justify-center"
    style={{ background: "#EDF0F5" }}
  >
    <div
      className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin"
      style={{ borderColor: "#4154A3" }}
    />
  </div>
);

/** Layout wrapper for landing pages. */
export function LandingLayout() {
  return (
    <div
      className="min-h-screen font-sans antialiased flex flex-col"
      style={{ background: "#EDF0F5" }}
    >
      <SiteHeader />
      <main className="flex-grow">
        <React.Suspense fallback={fallback}>
          <Outlet />
        </React.Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
