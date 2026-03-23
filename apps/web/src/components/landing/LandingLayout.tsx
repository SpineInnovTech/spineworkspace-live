import { Outlet } from "react-router";
import { LandingNav } from "./LandingNav";
import { LandingFooter } from "./LandingFooter";

export function LandingLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <LandingNav />
      <main className="flex-1">
        <Outlet />
      </main>
      <LandingFooter />
    </div>
  );
}
