import { Badge, Panel } from '@integratewise/one-access-ui';
import { ConnectorSubpage } from '../../components/subpage';
import { CAPABILITIES } from '../../lib/fixtures';

const sourceTone: Record<string, 'primary' | 'info' | 'neutral' | 'success' | 'warning'> = {
  connector: 'primary',
  mcp: 'info',
  plugin: 'neutral',
  agent: 'success',
  ai: 'warning',
  native: 'neutral',
};

export default function CapabilitiesPage() {
  return (
    <ConnectorSubpage
      active="capabilities"
      title="Capabilities"
      description="What each connector, MCP server, and agent can do. Capabilities are discovered from the provider and normalized."
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {CAPABILITIES.map((cap) => (
          <Panel key={cap.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="font-mono text-xs font-medium text-foreground">{cap.name}</p>
              <Badge variant={sourceTone[cap.sourceType]}>{cap.sourceType}</Badge>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{cap.description}</p>
            <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
              <span className="text-xs text-muted-foreground">{cap.source}</span>
              <div className="flex gap-1">
                {cap.recent ? <Badge variant="info">Recent</Badge> : null}
                {cap.recommended ? <Badge variant="primary">Recommended</Badge> : null}
                <Badge variant={cap.installed ? 'success' : 'neutral'}>
                  {cap.installed ? 'Installed' : 'Available'}
                </Badge>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </ConnectorSubpage>
  );
}
