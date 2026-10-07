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

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
              <th className="py-2 pr-4 font-medium">SPINE_ENV</th>
              <th className="py-2 pr-4 font-medium">Label</th>
              <th className="py-2 pr-4 font-medium">Deployment</th>
              <th className="py-2 font-medium">Public sites env</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => {
              const isActive = entry.spine_env === activeSpineEnv;
              return (
                <tr
                  key={entry.spine_env}
                  className={isActive ? "bg-muted/50 font-medium" : undefined}
                >
                  <td className="py-2 pr-4 font-mono text-xs">{entry.spine_env}</td>
                  <td className="py-2 pr-4">{entry.label}</td>
                  <td className="py-2 pr-4 font-mono text-xs">{entry.deployment}</td>
                  <td className="py-2 font-mono text-xs">{entry.public_sites_env}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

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
