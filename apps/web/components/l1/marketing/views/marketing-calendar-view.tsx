/**
 * Marketing — calendar of campaigns, launches, and scheduled content.
 */
import { useMemo } from "react";
import { CalendarDays } from "lucide-react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type CalendarItem = {
  id: string;
  title: string;
  date: string;
  kind: "campaign" | "launch" | "content";
};

export function MarketingCalendarView() {
  const { data: proj, loading } = useHydrateProjection<any>("marketing");

  const items = useMemo<CalendarItem[]>(() => {
    const campaigns = proj?.campaigns ?? proj?.marketingCampaigns ?? [];
    const launches = proj?.launches ?? [];
    const content = proj?.contentAssets ?? proj?.content ?? [];
    const mapped: CalendarItem[] = [];
    for (const c of campaigns) {
      if (!c?.start_date && !c?.startDate) continue;
      mapped.push({
        id: String(c.id ?? c.campaign_id ?? mapped.length),
        title: c.name ?? c.title ?? "Campaign",
        date: c.start_date ?? c.startDate,
        kind: "campaign",
      });
    }
    for (const l of launches) {
      if (!l?.date && !l?.launch_date) continue;
      mapped.push({
        id: String(l.id ?? mapped.length),
        title: l.name ?? "Launch",
        date: l.date ?? l.launch_date,
        kind: "launch",
      });
    }
    for (const a of content) {
      if (!a?.publish_date && !a?.scheduled_at) continue;
      mapped.push({
        id: String(a.id ?? mapped.length),
        title: a.title ?? a.name ?? "Content",
        date: a.publish_date ?? a.scheduled_at,
        kind: "content",
      });
    }
    return mapped.sort((left, right) => left.date.localeCompare(right.date));
  }, [proj]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Loading marketing calendar…
      </div>
    );
  }

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center gap-2">
        <CalendarDays className="h-5 w-5 text-muted-foreground" />
        <h2 className="text-lg font-semibold">Marketing calendar</h2>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No scheduled campaigns or launches yet. Connect marketing tools or add campaigns to populate
          the calendar.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
                  <Badge variant="secondary">{item.kind}</Badge>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">{item.date}</CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
