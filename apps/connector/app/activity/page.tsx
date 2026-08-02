import { Badge, Panel } from '@integratewise/one-access-ui';
import { ConnectorSubpage } from '../../components/subpage';
import { ACTIVITY } from '../../lib/fixtures';

const kindTone: Record<string, 'success' | 'info' | 'warning' | 'destructive' | 'neutral' | 'primary'> = {
  invocation: 'primary',
  grant: 'success',
  discovery: 'info',
  connection: 'warning',
  approval: 'info',
  denial: 'destructive',
  publication: 'success',
  projection: 'neutral',
};

export default function ActivityPage() {
  return (
    <ConnectorSubpage
      active="activity"
      title="Activity"
      description="Audit trail of grants, shares, discovery runs, and publications across the One Access network."
    >
      <Panel className="divide-y divide-border p-0">
        {ACTIVITY.map((event) => (
          <div key={event.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Badge variant={kindTone[event.kind] ?? 'neutral'}>{event.kind}</Badge>
                <p className="text-sm font-medium text-foreground">{event.message}</p>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{event.actor}</p>
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">{event.at}</span>
          </div>
        ))}
      </Panel>
    </ConnectorSubpage>
  );
}
