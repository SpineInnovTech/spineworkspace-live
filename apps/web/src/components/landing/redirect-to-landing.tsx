/**
 * Redirect to main marketing site (apps/landing)
 * When VITE_LANDING_URL is set (e.g. https://integratewise.ai), root and marketing
 * routes on app.integratewise.ai redirect to the landing. App routes (/app/*, /oauth/*) are unchanged.
 */
import { useEffect } from "react";
import { useLocation } from "react-router";

const LANDING_URL = import.meta.env.VITE_LANDING_URL || "";

export function RedirectToLanding() {
  const location = useLocation();

  useEffect(() => {
    if (!LANDING_URL) return;
    const target = new URL(location.pathname + location.search, LANDING_URL);
    window.location.replace(target.toString());
  }, [location.pathname, location.search]);

  if (!LANDING_URL) return null;

  return (
    <div className="min-h-screen bg-[#0C1222] flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-10 h-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-white/60 text-sm">Redirecting to IntegrateWise...</p>
      </div>
    </div>
  );
}
