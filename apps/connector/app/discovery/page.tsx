import { Badge, Banner, Panel } from '@integratewise/one-access-ui';
import { ConnectorSubpage } from '../../components/subpage';
import { DISCOVERY_RUNS, DISCOVERED_RESOURCES } from '../../lib/fixtures';

const runTone: Record<string, 'success' | 'info' | 'destructive'> = {
  complete: 'success',
  running: 'info',
  failed: 'destructive',
};

const resourceTone: Record<string, 'success' | 'info' | 'warning' | 'neutral'> = {
  imported: 'success',
  pending: 'info',
  conflict: 'warning',
  duplicate: 'neutral',
};

export default function DiscoveryPage() {
  return (
    <ConnectorSubpage
      active="discovery"
      title="Discovery"
      description="The discovery engine identifies connected sources across hosts and unifies them into a canonical connection graph."
    >
      <Banner variant="info" title="Canonical source priority">
        When a host (e.g. ChatGPT) is already connected to many applications, those become the
        canonical source. The integration manager shares them with the host and discovers the rest.
      </Banner>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Discovery runs" description="Recent scans across hosts and registries.">
          <ul className="space-y-3">
            {DISCOVERY_RUNS.map((run) => (
              <li
                key={run.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2.5"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{run.source}</p>
                  <p className="text-xs text-muted-foreground">
                    Started {run.started} · {run.duration}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="neutral">{run.found} found</Badge>
                  <Badge variant={runTone[run.status]}>{run.status}</Badge>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Discovered resources" description="Capabilities found, before and after unification.">
          <ul className="space-y-3">
            {DISCOVERED_RESOURCES.map((res) => (
              <li
                key={res.id}
                className="rounded-lg border border-border bg-background px-3 py-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-xs font-medium text-foreground">{res.name}</p>
                  <Badge variant={resourceTone[res.status]}>{res.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {res.kind} · via {res.source} · confidence {Math.round(res.confidence * 100)}%
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </ConnectorSubpage>
  );
}
