'use client';

import { useState } from 'react';
import { Badge, Button, LifecycleBadge, Panel } from '@integratewise/one-access-ui';
import { ConnectorSubpage } from '../../components/subpage';
import { PUBLICATIONS, type Publication } from '../../lib/fixtures';

const nextAction: Partial<Record<Publication['status'], string>> = {
  draft: 'Submit for review',
  'in-review': 'Approve',
  approved: 'Publish',
  rejected: 'Resubmit',
};

export default function PublicationsPage() {
  const [publications, setPublications] = useState<Publication[]>(PUBLICATIONS);

  const advance = (id: string) => {
    setPublications((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        if (p.status === 'rejected') return { ...p, status: 'in-review' as const };
        const order: Publication['status'][] = ['draft', 'in-review', 'approved', 'published'];
        const idx = order.indexOf(p.status);
        if (idx >= 0 && idx < order.length - 1) return { ...p, status: order[idx + 1] };
        return p;
      }),
    );
  };

  return (
    <ConnectorSubpage
      active="publications"
      title="Publications"
      description="Connector publishing workflow: draft → review → approved → published to the marketplace catalog."
    >
      <div className="space-y-3">
        {publications.map((pub) => {
          const action = nextAction[pub.status];
          return (
            <Panel key={pub.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-foreground">{pub.name}</p>
                  <LifecycleBadge status={pub.status} />
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  v{pub.version} · {pub.type} · {pub.publisher} · updated {pub.updated}
                </p>
                <div className="mt-1.5">
                  <Badge variant="neutral">{pub.scopes} scopes</Badge>
                </div>
              </div>
              {action ? (
                <Button variant="secondary" onClick={() => advance(pub.id)}>
                  {action}
                </Button>
              ) : (
                <Badge variant="success">Live in catalog</Badge>
              )}
            </Panel>
          );
        })}
      </div>
    </ConnectorSubpage>
  );
}
