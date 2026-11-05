import {
  EventItem,
  EventTimeline,
  PageHeader,
  Panel,
  PlatformBadge,
} from "@spineworkspace/design-system";
import { conversations } from "@/lib/data";

export const metadata = {
  title: "Communications — SpineWorkspace Platform",
};

export default function CommunicationsPage() {
  const unread = conversations.filter((conversation) => conversation.unread).length;

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Workspace"
        title="Communications"
        description="Cross-channel continuity with source and timestamp preserved on every item."
        actions={<PlatformBadge tone="info">{unread} unread</PlatformBadge>}
      />
      <div className="mx-auto w-full max-w-5xl px-4 lg:px-6">
        <Panel title="Inbox" description="Recent messages across connected communication sources.">
          <EventTimeline>
            {conversations.map((conversation) => (
              <EventItem
                key={conversation.id}
                title={conversation.channel}
                timestamp={conversation.at}
                source={conversation.source}
                tone={conversation.unread ? "info" : "neutral"}
              >
                {conversation.preview}
              </EventItem>
            ))}
          </EventTimeline>
        </Panel>
      </div>
    </div>
  );
}
