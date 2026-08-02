import { Badge, Panel } from '@integratewise/one-access-ui';
import { ConnectorSubpage } from '../../components/subpage';
import { HOST_PROJECTIONS } from '../../lib/fixtures';

export default function HostsPage() {
  return (
    <ConnectorSubpage
      active="hosts"
      title="Hosts"
      description="Applications and agents that consume shared connections. Each host receives scoped grants, never credentials."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {HOST_PROJECTIONS.map((host) => (
          <Panel key={host.hostId} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-semibold text-foreground">{host.hostName}</h3>
              <Badge variant={host.unsupported > 0 ? 'warning' : 'success'}>
                {host.unsupported > 0 ? `${host.unsupported} unsupported` : 'Fully supported'}
              </Badge>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-3 text-center">
              <div>
                <dt className="text-xs text-muted-foreground">Connections</dt>
                <dd className="mt-0.5 text-lg font-semibold text-foreground">{host.connections}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Capabilities</dt>
                <dd className="mt-0.5 text-lg font-semibold text-foreground">{host.capabilities}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Grants</dt>
                <dd className="mt-0.5 text-lg font-semibold text-foreground">{host.grants}</dd>
              </div>
            </dl>
          </Panel>
        ))}
      </div>
    </ConnectorSubpage>
  );
}
