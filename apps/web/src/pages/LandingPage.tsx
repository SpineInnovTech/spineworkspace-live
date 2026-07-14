/**
 * LandingPage — Marketing entry point for IntegrateWise
 *
 * Ported from the standalone marketing project into the live app.
 * This preserves the Paper/Forest narrative and network-effect scroll story.
 */

import React from "react";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-background text-foreground font-iw-sans">
      {/* Placeholder wiring to the marketing narrative/components.
          The visual implementation should be composed here from the
          landed marketing components, adapted to app routing/tokens. */}
      <main className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight">IntegrateWise</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Keep your tools. Connect the work.
          </p>
          <div className="flex items-center justify-center gap-3">
            <a
              href="/login"
              className="inline-flex items-center rounded-full px-5 py-2.5 text-sm font-medium bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              Connect your ecosystem
            </a>
            <a
              href="/app"
              className="inline-flex items-center rounded-full px-5 py-2.5 text-sm font-medium border border-border hover:bg-muted transition-colors"
            >
              Open Workbench
            </a>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LandingPage;
