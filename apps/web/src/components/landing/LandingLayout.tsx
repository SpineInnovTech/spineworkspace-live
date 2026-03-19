import { Outlet } from "react-router";
import React from "react";
import { HeaderV2 } from "@/components/landing/v2/HeaderV2";
import { Footer } from "@/components/landing/Footer";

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
      <HeaderV2 />
      <main className="flex-grow">
        <React.Suspense fallback={fallback}>
          <Outlet />
        </React.Suspense>
      </main>
      <Footer />
    </div>
  );
}
