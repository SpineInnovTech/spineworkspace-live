"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Bell, Building2, Save, ShieldCheck, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader, PageShell } from "@/components/patterns/page-header";
import { seedProfile, seedWorkspace } from "@/lib/data/seed/workspace";

export default function SettingsPage() {
  const [profile, setProfile] = useState(seedProfile);
  const [workspaceName, setWorkspaceName] = useState(seedWorkspace.name);
  const [notifPrefs, setNotifPrefs] = useState({ approvals: true, pipeline: true, twin: true, governance: true });

  function save() {
    toast.success("Settings saved");
  }

  return (
    <PageShell className="max-w-3xl">
      <PageHeader eyebrow="Manage" title="Settings" description="Workspace, profile, and notification preferences." />

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile" className="gap-1.5"><User className="size-4" /> Profile</TabsTrigger>
          <TabsTrigger value="workspace" className="gap-1.5"><Building2 className="size-4" /> Workspace</TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5"><Bell className="size-4" /> Notifications</TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5"><ShieldCheck className="size-4" /> Security</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card className="p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Full name</Label>
                <Input value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Work email</Label>
                <Input value={profile.workEmail} onChange={(e) => setProfile({ ...profile, workEmail: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Job title</Label>
                <Input value={profile.jobTitle} onChange={(e) => setProfile({ ...profile, jobTitle: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Timezone</Label>
                <Input value={profile.timezone} onChange={(e) => setProfile({ ...profile, timezone: e.target.value })} />
              </div>
            </div>
            <Button className="mt-5 gap-1.5" onClick={save}><Save className="size-4" /> Save changes</Button>
          </Card>
        </TabsContent>

        <TabsContent value="workspace">
          <Card className="p-5">
            <div className="space-y-1.5">
              <Label>Workspace name</Label>
              <Input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div><p className="text-xs text-muted-foreground">Plan</p><p className="font-medium capitalize text-foreground">{seedWorkspace.plan}</p></div>
              <div><p className="text-xs text-muted-foreground">Region</p><p className="font-medium text-foreground">{seedWorkspace.region}</p></div>
              <div><p className="text-xs text-muted-foreground">Created</p><p className="font-medium text-foreground">{new Date(seedWorkspace.createdAt).toLocaleDateString()}</p></div>
            </div>
            <Button className="mt-5 gap-1.5" onClick={save}><Save className="size-4" /> Save changes</Button>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card className="divide-y divide-border p-0">
            {([
              { key: "approvals", label: "Approval requests", description: "New governance approvals need your review" },
              { key: "pipeline", label: "Pipeline updates", description: "Hydration progress and connection issues" },
              { key: "twin", label: "AI Twin insights", description: "Proactive suggestions from your Twin" },
              { key: "governance", label: "Governance decisions", description: "When an approval is decided by your team" },
            ] as const).map((pref) => (
              <div key={pref.key} className="flex items-center justify-between gap-4 px-5 py-4">
                <div>
                  <p className="text-sm font-medium text-foreground">{pref.label}</p>
                  <p className="text-xs text-muted-foreground">{pref.description}</p>
                </div>
                <Switch
                  checked={notifPrefs[pref.key]}
                  onCheckedChange={(checked) => setNotifPrefs({ ...notifPrefs, [pref.key]: checked })}
                />
              </div>
            ))}
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card className="p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <h3 className="font-medium text-foreground">Authentication is managed by your identity provider</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Sign-in, MFA, and session policy are enforced by Clerk behind the platform boundary — not by this
                  frontend. Manage devices and sessions from your account menu.
                </p>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}
