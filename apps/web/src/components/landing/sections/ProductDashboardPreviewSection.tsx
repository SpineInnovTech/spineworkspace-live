import { AlertCircle, CheckCircle2 } from "lucide-react";
import { StaggerChildren, StaggerItem } from "@/components/motion";

export function ProductDashboardPreviewSection() {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-foreground mb-10">
          Product Dashboard Preview
        </h2>
        <div className="max-w-2xl mx-auto rounded-xl border border-border bg-background p-6 shadow-lg">
          <StaggerChildren className="contents" stagger={0.12}>
            <StaggerItem>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Morning overview</p>
                  <p className="font-medium text-foreground mt-1">All systems synced</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Integration health</p>
                  <p className="font-medium text-foreground mt-1">8 connected</p>
                </div>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="p-4 rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 workspace-signal-pulse">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">Churn risk detected</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Account Acme Corp — suggest notifying account manager.
                    </p>
                    <button type="button" className="mt-2 text-sm font-medium text-primary hover:underline">
                      Approve action →
                    </button>
                  </div>
                </div>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                Signals requiring attention • Suggested actions
              </div>
            </StaggerItem>
          </StaggerChildren>
        </div>
      </div>
    </section>
  );
}
