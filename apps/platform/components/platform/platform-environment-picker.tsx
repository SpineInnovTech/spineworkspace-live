import {
  CoreTable,
  CoreTableBody,
  CoreTableCell,
  CoreTableHead,
  CoreTableHeader,
  CoreTableRow,
} from "@spineworkspace/design-system/primitives";
import type { EnvironmentPickerEntry } from "@spineworkspace/config/platform-bindings";
import { ConsoleFact, consoleRecordClass, consoleRecordTitleClass } from "@/components/console/console-fields";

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
    <div className="space-y-4">
      <p className="text-sm leading-6 text-muted-foreground">
        Compiled from <code className="font-mono text-sm leading-6 text-foreground">config/platform-bindings.yaml</code>. Active{" "}
        <span className="font-medium text-foreground">{activeSpineEnv}</span> — switching lanes
        requires redeploy with the matching <code className="font-mono text-sm leading-6 text-foreground">SPINE_ENV</code>.
      </p>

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
                <CoreTableCell className="font-mono text-sm leading-6">{entry.spine_env}</CoreTableCell>
                <CoreTableCell>{entry.label}</CoreTableCell>
                <CoreTableCell className="font-mono text-sm leading-6">{entry.deployment}</CoreTableCell>
                <CoreTableCell className="font-mono text-sm leading-6">{entry.public_sites_env}</CoreTableCell>
              </CoreTableRow>
            );
          })}
        </CoreTableBody>
      </CoreTable>

      <div>
        <h3 className={consoleRecordTitleClass}>Resolved URLs (active environment)</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {URL_KEYS.map((key) => {
            const value = resolvedUrls[key];
            if (!value) return null;
            return (
              <div key={key} className={consoleRecordClass}>
                <ConsoleFact label={key} value={value} mono />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
