import { Button, PageHeader, Panel } from "@spineworkspace/design-system";
import { Check } from "lucide-react";
import { ActivationShell } from "../../components/activation-shell";
import { APP_URLS } from "../../lib/fixtures";

export default function CompletePage() {
  return (
    <ActivationShell>
      <PageHeader
        title="Activation complete"
        description="Summary of the activated tenant and workspace."
      />
      <div className="px-4 py-6 lg:px-6">
        <Panel className="max-w-2xl">
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="h-6 w-6" aria-hidden />
            </span>
            <p className="text-lg font-semibold">Acme Corp · Production</p>
            <p className="max-w-md text-sm text-muted-foreground leading-6">
              Activated via ChatGPT. Two inherited connections, readiness validated, and teammates
              invited.
            </p>
            <div className="mt-2 flex gap-2">
              <Button>Return to host</Button>
              <a href={APP_URLS.connector}>
                <Button variant="secondary">Open Connector</Button>
              </a>
            </div>
          </div>
        </Panel>
      </div>
    </ActivationShell>
  );
}
