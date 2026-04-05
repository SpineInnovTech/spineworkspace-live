import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const campaigns = [
  { name: "AI Ops Summit", budget: 95000, pipeline: 420000, progress: 78 },
  { name: "RevOps in 30 Days", budget: 42000, pipeline: 210000, progress: 64 },
  { name: "Customer Expansion Playbook", budget: 31000, pipeline: 132000, progress: 57 },
];

const leads = [
  { company: "Northwind", source: "LinkedIn", score: 88 },
  { company: "Kinetiq", source: "Webinar", score: 81 },
  { company: "Aster Labs", source: "Organic", score: 76 },
  { company: "BlueSky", source: "Paid Search", score: 73 },
];

const channels = [
  { channel: "Email", engagement: 62 },
  { channel: "Social", engagement: 49 },
  { channel: "Blog", engagement: 57 },
  { channel: "Website", engagement: 69 },
];

export function MarketingCampaignsView() {
  return (
    <div className="p-6 grid gap-4">
      {campaigns.map((campaign) => (
        <Card key={campaign.name}>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">{campaign.name}</CardTitle>
            <Badge>{campaign.progress}% live</Badge>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Budget: ${campaign.budget.toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground">
              Pipeline: ${campaign.pipeline.toLocaleString()}
            </p>
            <Progress value={campaign.progress} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function MarketingLeadsView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Lead Queue</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {leads.map((lead) => (
            <div
              key={lead.company}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div>
                <p className="text-sm font-medium">{lead.company}</p>
                <p className="text-xs text-muted-foreground">Source: {lead.source}</p>
              </div>
              <Badge>{lead.score} score</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function MarketingAnalyticsView() {
  return (
    <div className="p-6 grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>CAC</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">$1,820</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Lead-to-Win</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">5.7%</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Paid ROI</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">3.4x</p>
        </CardContent>
      </Card>
    </div>
  );
}

function ChannelContentView({ title }: { title: string }) {
  return (
    <div className="p-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{title}</CardTitle>
          <Button size="sm">Create</Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {channels.map((channel) => (
            <div key={channel.channel} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span>{channel.channel}</span>
                <span>{channel.engagement}% engagement</span>
              </div>
              <Progress value={channel.engagement} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function MarketingEmailView() {
  return <ChannelContentView title="Email Studio" />;
}

export function MarketingSocialView() {
  return <ChannelContentView title="Social Calendar" />;
}

export function MarketingBlogView() {
  return <ChannelContentView title="Blog Pipeline" />;
}

export function MarketingWebsiteView() {
  return <ChannelContentView title="Website Optimization" />;
}
