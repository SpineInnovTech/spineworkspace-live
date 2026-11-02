import type { Metadata } from "next";
import { Database } from "lucide-react";
import { ConnectionModel } from "@/components/platform/vercel-setup/connection-model";
import { VercelConnectPanel } from "@/components/platform/vercel-setup/vercel-connect-panel";
import { HostList } from "@/components/platform/vercel-setup/host-list";
import { SetupStepSection } from "@/components/platform/vercel-setup/setup-step";
import { SetupStatusLabel } from "@/components/platform/vercel-setup/setup-status";
import {
  AFTER_PUBLISH,
  APP_HOSTS,
  LEAVE_UNSET,
  SETUP_STEPS,
  SOLUTION_HOSTS,
} from "@/components/platform/vercel-setup/setup-data";

export const metadata: Metadata = {
  title: "Vercel setup",
  description:
    "Ordered setup sheet for the SpineWorkspace Vercel team, project, services, connectors, and domains.",
};

export default function VercelSetupPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-3 border-b border-border pb-6">
        <p className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <Database aria-hidden="true" className="size-4" />
          Spine InnovTech / SpineWorkspace
        </p>
        <h1 className="text-balance text-2xl font-semibold text-foreground">Vercel setup</h1>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
          Recorded configuration for Vercel frontends with Cloudflare backends and Neon Auth. This
          November 2, 2026 snapshot is not a live readiness check. Verify the reviewed deployment
          before changing domain ownership.
        </p>
        <dl className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs">
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">Project</dt>
            <dd className="text-foreground">spineworkspace-live</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">Team</dt>
            <dd className="text-foreground">spineinnovtech-4270</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-muted-foreground">Branch</dt>
            <dd className="text-foreground">main</dd>
          </div>
        </dl>
      </header>

      <ol className="flex flex-col" aria-label="Setup steps">
        {SETUP_STEPS.map((step, index) => (
          <li key={step.id}>
            <SetupStepSection
              index={index + 1}
              id={step.id}
              title={step.title}
              summary={step.summary}
              rows={step.rows}
              note={step.note}
            >
              {step.id === "domains" && (
                <div className="flex flex-col gap-4 rounded-md border border-border bg-card p-3">
                  <HostList
                    label="Planned app entry hosts"
                    hosts={APP_HOSTS}
                    domain="spineworkspace.com"
                  />
                  <HostList
                    label="Planned solution hosts"
                    hosts={SOLUTION_HOSTS}
                    domain="spineworkspace.com"
                  />
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Account Success is active in the candidate. The other 15 solution pages show
                    Coming soon.
                  </p>
                </div>
              )}
            </SetupStepSection>
          </li>
        ))}
        <li>
          <SetupStepSection
            index={SETUP_STEPS.length + 1}
            id="leave-unset"
            title="Outside this release"
            summary="Do not enable optional services for this release. Preserve any existing configuration."
            rows={[]}
            isLast
          >
            <ul className="flex flex-wrap gap-1.5">
              {LEAVE_UNSET.map((item) => (
                <li
                  key={item}
                  className="rounded border border-border px-1.5 py-0.5 text-xs text-muted-foreground"
                >
                  {item}
                </li>
              ))}
            </ul>
            <ul className="flex flex-col divide-y divide-border rounded-md border border-dashed border-border">
              {AFTER_PUBLISH.map((row) => (
                <li key={row.label} className="flex items-center justify-between gap-4 px-3 py-2">
                  <span className="text-sm text-muted-foreground">{row.label}</span>
                  <SetupStatusLabel status={row.status} />
                </li>
              ))}
            </ul>
            <p className="text-pretty border-l-2 border-border pl-3 text-xs leading-relaxed text-muted-foreground">
              AI Gateway uses a separate team API key for model calls. It is not part of importing
              the repo.
            </p>
          </SetupStepSection>
        </li>
      </ol>

      <ConnectionModel />
      <VercelConnectPanel />
    </div>
  );
}
