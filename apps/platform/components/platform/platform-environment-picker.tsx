import {
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
} from "@spineworkspace/design-system";
import type { EnvironmentPickerEntry } from "@spineworkspace/config/platform-bindings";

type PlatformEnvironmentPickerProps = {
  activeSpineEnv: string;
  entries: EnvironmentPickerEntry[];
  resolvedUrls: Record<string, string>;
};

const URL_KEYS = [
  "gateway_url",
  "auth_url",
  "web_url",
  "mcp_url",
  "agent_gateway_url",
] as const;

export function PlatformEnvironmentPicker({
  activeSpineEnv,
  entries,
  resolvedUrls,
}: PlatformEnvironmentPickerProps) {
  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-4">
      <div>
        <h2 className="text-lg font-semibold">Platform URL bindings (SSOT)</h2>
        <p className="text-sm text-muted-foreground">
          Compiled from <code className="text-xs">config/platform-bindings.yaml</code>. Active{" "}
          <span className="font-medium text-foreground">{activeSpineEnv}</span> — switching lanes
          requires redeploy with the matching <code className="text-xs">SPINE_ENV</code>.
        </p>
      </div>

      <CoreTable>
        <CoreTableHeader>
          <CoreTableRow>
            <CoreTableHead scope="col">SPINE_ENV</CoreTableHead>
            <CoreTableHead scope="col">Label</CoreTableHead>
            <CoreTableHead scope="col">Deployment</CoreTableHead>
            <CoreTableHead scope="col">Public sites env</CoreTableHead>
          </CoreTableRow>
        </CoreTableHeader>
        <CoreTableBody>
          {entries.map((entry) => {
            const isActive = entry.spine_env === activeSpineEnv;
            return (
              <CoreTableRow
                key={entry.spine_env}
                className={isActive ? "bg-muted/50 font-medium" : undefined}
              >
                <CoreTableCell className="font-mono text-xs">{entry.spine_env}</CoreTableCell>
                <CoreTableCell>{entry.label}</CoreTableCell>
                <CoreTableCell className="font-mono text-xs">{entry.deployment}</CoreTableCell>
                <CoreTableCell className="font-mono text-xs">{entry.public_sites_env}</CoreTableCell>
              </CoreTableRow>
            );
          })}
        </CoreTableBody>
      </CoreTable>

      <div>
        <h3 className="text-sm font-medium">Resolved URLs (active environment)</h3>
        <dl className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
          {URL_KEYS.map((key) => {
            const value = resolvedUrls[key];
            if (!value) return null;
            return (
              <div key={key} className="rounded border border-border/60 px-3 py-2">
                <dt className="font-mono text-muted-foreground">{key}</dt>
                <dd className="mt-1 break-all font-mono text-foreground">{value}</dd>
              </div>
            );
          })}
        </dl>
      </div>
    </div>
  );
}
