"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  User,
  Bell,
  Shield,
  Palette,
  Database,
  Webhook,
  Globe,
  Lock,
  Sparkles,
  Save,
  Loader2,
  Moon,
  Sun,
  Monitor,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useConnectorsStatus, useMemoryPropose } from "@/lib/spine-network/hooks";

const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  workspaceName: z.string().min(1, "Workspace name is required"),
  workspaceUrl: z.string().min(1, "URL is required"),
  timezone: z.string(),
  language: z.string(),
});

const governanceSchema = z.object({
  autoApproveThreshold: z.number().min(0).max(100),
  hitlThreshold: z.number().min(0).max(100),
  requireReasonForDeletes: z.boolean(),
  maxBulkOperations: z.number().min(1).max(1000),
  twinConfidenceMin: z.number().min(0).max(100),
});

type ProfileValues = z.infer<typeof profileSchema>;
type GovernanceValues = z.infer<typeof governanceSchema>;

export function SettingsView() {
  const [saving, setSaving] = useState(false);
  const { data: connectorsData } = useConnectorsStatus();
  const { propose } = useMemoryPropose();

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema as any),
    defaultValues: {
      name: "Admin User",
      email: "admin@spineworkspace.com",
      workspaceName: "SpineWorkspace",
      workspaceUrl: "spineworkspace.app",
      timezone: "America/New_York",
      language: "en",
    },
  });

  const governanceForm = useForm<GovernanceValues>({
    resolver: zodResolver(governanceSchema as any),
    defaultValues: {
      autoApproveThreshold: 85,
      hitlThreshold: 60,
      requireReasonForDeletes: true,
      maxBulkOperations: 50,
      twinConfidenceMin: 70,
    },
  });

  async function onProfileSubmit(values: ProfileValues) {
    setSaving(true);
    try {
      await propose({
        scope: "org",
        category: "settings",
        data: { type: "profile_update", ...values },
        reasoning: "User updated profile settings",
        confidence: 0.95,
      });
      toast.success("Settings saved");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  async function onGovernanceSubmit(values: GovernanceValues) {
    setSaving(true);
    try {
      await propose({
        scope: "org",
        category: "governance_config",
        data: values,
        reasoning: "Admin updated governance thresholds",
        confidence: 0.99,
      });
      toast.success("Governance settings saved");
    } catch {
      toast.error("Failed to save governance settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your workspace preferences</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="bg-muted flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="general" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="governance" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Governance
          </TabsTrigger>
          <TabsTrigger value="twin" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Twin AI
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex items-center gap-2">
            <Webhook className="h-4 w-4" />
            Integrations
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Form {...profileForm}>
            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Workspace Information</CardTitle>
                  <CardDescription>Basic information about your workspace</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={profileForm.control}
                    name="workspaceName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Workspace Name</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={profileForm.control}
                    name="workspaceUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Workspace URL</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Account</CardTitle>
                  <CardDescription>Your personal account settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={profileForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Display Name</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={profileForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input type="email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={profileForm.control}
                      name="timezone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Timezone</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="America/New_York">Eastern (ET)</SelectItem>
                              <SelectItem value="America/Chicago">Central (CT)</SelectItem>
                              <SelectItem value="America/Denver">Mountain (MT)</SelectItem>
                              <SelectItem value="America/Los_Angeles">Pacific (PT)</SelectItem>
                              <SelectItem value="Europe/London">GMT</SelectItem>
                              <SelectItem value="Europe/Berlin">CET</SelectItem>
                              <SelectItem value="Asia/Tokyo">JST</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={profileForm.control}
                      name="language"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Language</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="en">English</SelectItem>
                              <SelectItem value="es">Spanish</SelectItem>
                              <SelectItem value="fr">French</SelectItem>
                              <SelectItem value="de">German</SelectItem>
                              <SelectItem value="ja">Japanese</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button type="submit" disabled={saving}>
                    {saving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    Save Changes
                  </Button>
                </CardContent>
              </Card>
            </form>
          </Form>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Email Notifications</CardTitle>
              <CardDescription>Configure your email notification preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                {
                  title: "Task assignments",
                  desc: "Get notified when tasks are assigned to you",
                  defaultChecked: true,
                },
                {
                  title: "Deal stage changes",
                  desc: "Get notified when deals move through the pipeline",
                  defaultChecked: true,
                },
                {
                  title: "Document updates",
                  desc: "Get notified when documents you follow are updated",
                  defaultChecked: true,
                },
                {
                  title: "Approval requests",
                  desc: "Get notified when governance items need your approval",
                  defaultChecked: true,
                },
                {
                  title: "Twin suggestions",
                  desc: "Get notified when your AI Twin has recommendations",
                  defaultChecked: false,
                },
                {
                  title: "Weekly digest",
                  desc: "Receive a weekly summary of activity",
                  defaultChecked: false,
                },
                {
                  title: "Metric alerts",
                  desc: "Get notified when metrics hit thresholds",
                  defaultChecked: true,
                },
                {
                  title: "Connector health",
                  desc: "Get notified when integrations have sync issues",
                  defaultChecked: true,
                },
              ].map((item, i) => (
                <div key={i}>
                  {i > 0 && <Separator className="mb-4" />}
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-card-foreground">{item.title}</p>
                      <p className="text-sm text-muted-foreground">{item.desc}</p>
                    </div>
                    <Switch defaultChecked={item.defaultChecked} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Theme</CardTitle>
              <CardDescription>Customize the appearance of your workspace</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-medium">Color Scheme</p>
                <RadioGroup defaultValue="system" className="grid grid-cols-3 gap-4">
                  <div className="flex flex-col items-center gap-2">
                    <label
                      htmlFor="theme-light"
                      className="flex h-20 w-full cursor-pointer items-center justify-center rounded-lg border-2 border-muted bg-white transition-colors hover:border-primary has-[:checked]:border-primary"
                    >
                      <RadioGroupItem value="light" id="theme-light" className="sr-only" />
                      <Sun className="h-6 w-6 text-amber-500" />
                    </label>
                    <span className="text-xs text-muted-foreground">Light</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <label
                      htmlFor="theme-dark"
                      className="flex h-20 w-full cursor-pointer items-center justify-center rounded-lg border-2 border-muted bg-slate-900 transition-colors hover:border-primary has-[:checked]:border-primary"
                    >
                      <RadioGroupItem value="dark" id="theme-dark" className="sr-only" />
                      <Moon className="h-6 w-6 text-slate-300" />
                    </label>
                    <span className="text-xs text-muted-foreground">Dark</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <label
                      htmlFor="theme-system"
                      className="flex h-20 w-full cursor-pointer items-center justify-center rounded-lg border-2 border-muted bg-gradient-to-r from-white to-slate-900 transition-colors hover:border-primary has-[:checked]:border-primary"
                    >
                      <RadioGroupItem value="system" id="theme-system" className="sr-only" />
                      <Monitor className="h-6 w-6 text-slate-500" />
                    </label>
                    <span className="text-xs text-muted-foreground">System</span>
                  </div>
                </RadioGroup>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Compact mode</p>
                  <p className="text-sm text-muted-foreground">Reduce spacing for denser layouts</p>
                </div>
                <Switch />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Reduce motion</p>
                  <p className="text-sm text-muted-foreground">
                    Minimize animations and transitions
                  </p>
                </div>
                <Switch />
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-medium">Font size</p>
                  <Badge variant="secondary">14px</Badge>
                </div>
                <Slider defaultValue={[14]} min={12} max={20} step={1} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="governance" className="space-y-6">
          <Form {...governanceForm}>
            <form onSubmit={governanceForm.handleSubmit(onGovernanceSubmit)} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Governance Thresholds
                  </CardTitle>
                  <CardDescription>
                    Configure auto-approval, HITL review, and rejection thresholds
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={governanceForm.control}
                    name="autoApproveThreshold"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel>Auto-approve threshold</FormLabel>
                          <Badge variant="outline">{field.value}%</Badge>
                        </div>
                        <FormControl>
                          <Slider
                            min={50}
                            max={100}
                            step={5}
                            value={[field.value]}
                            onValueChange={([v]) => field.onChange(v)}
                          />
                        </FormControl>
                        <FormDescription>
                          Actions with confidence at or above this threshold are auto-approved
                        </FormDescription>
                      </FormItem>
                    )}
                  />

                  <Separator />

                  <FormField
                    control={governanceForm.control}
                    name="hitlThreshold"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel>HITL review threshold</FormLabel>
                          <Badge variant="outline">{field.value}%</Badge>
                        </div>
                        <FormControl>
                          <Slider
                            min={20}
                            max={90}
                            step={5}
                            value={[field.value]}
                            onValueChange={([v]) => field.onChange(v)}
                          />
                        </FormControl>
                        <FormDescription>
                          Actions between this and auto-approve go to human review queue
                        </FormDescription>
                      </FormItem>
                    )}
                  />

                  <Separator />

                  <FormField
                    control={governanceForm.control}
                    name="requireReasonForDeletes"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between">
                        <div>
                          <FormLabel>Require reason for deletes</FormLabel>
                          <FormDescription>
                            Users must provide a reason when deleting records
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <Separator />

                  <FormField
                    control={governanceForm.control}
                    name="maxBulkOperations"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Max bulk operations</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={1}
                            max={1000}
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormDescription>Maximum number of records per bulk action</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" disabled={saving}>
                    {saving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    Save Governance Settings
                  </Button>
                </CardContent>
              </Card>
            </form>
          </Form>
        </TabsContent>

        <TabsContent value="twin" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Twin AI Configuration
              </CardTitle>
              <CardDescription>
                Configure your AI Twin's behavior and autonomy level
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-medium">Autonomy Level</p>
                <RadioGroup defaultValue="suggest">
                  <div className="flex items-start gap-3 rounded-md border p-3">
                    <RadioGroupItem value="observe" id="twin-observe" className="mt-0.5" />
                    <div>
                      <label htmlFor="twin-observe" className="text-sm font-medium cursor-pointer">
                        Observe Only
                      </label>
                      <p className="text-xs text-muted-foreground">
                        Twin observes and learns but takes no actions
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-md border p-3">
                    <RadioGroupItem value="suggest" id="twin-suggest" className="mt-0.5" />
                    <div>
                      <label htmlFor="twin-suggest" className="text-sm font-medium cursor-pointer">
                        Suggest Actions
                      </label>
                      <p className="text-xs text-muted-foreground">
                        Twin suggests actions but requires your approval
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-md border p-3">
                    <RadioGroupItem value="auto" id="twin-auto" className="mt-0.5" />
                    <div>
                      <label htmlFor="twin-auto" className="text-sm font-medium cursor-pointer">
                        Auto-act (with guardrails)
                      </label>
                      <p className="text-xs text-muted-foreground">
                        Twin acts autonomously within governance thresholds
                      </p>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              <Separator />

              <Accordion type="single" collapsible>
                <AccordionItem value="capabilities">
                  <AccordionTrigger>Twin Capabilities</AccordionTrigger>
                  <AccordionContent className="space-y-3">
                    {[
                      { id: "draft-emails", label: "Draft email replies", checked: true },
                      { id: "update-records", label: "Update CRM records", checked: true },
                      { id: "schedule-meetings", label: "Schedule meetings", checked: false },
                      {
                        id: "create-tasks",
                        label: "Create tasks from conversations",
                        checked: true,
                      },
                      { id: "pipeline-updates", label: "Update deal stages", checked: false },
                      { id: "summarize", label: "Generate meeting summaries", checked: true },
                    ].map((cap) => (
                      <div key={cap.id} className="flex items-center gap-3">
                        <Checkbox id={cap.id} defaultChecked={cap.checked} />
                        <label htmlFor={cap.id} className="text-sm cursor-pointer">
                          {cap.label}
                        </label>
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="memory">
                  <AccordionTrigger>Memory & Context</AccordionTrigger>
                  <AccordionContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Memory usage</span>
                        <span className="text-muted-foreground">2.4 MB / 10 MB</span>
                      </div>
                      <Progress value={24} className="h-2" />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Persist context across sessions</p>
                        <p className="text-xs text-muted-foreground">
                          Remember context from previous conversations
                        </p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" className="text-destructive">
                          Clear AI Continuity Memory
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Clear AI Continuity Memory?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will erase all learned context and preferences. Your Twin will
                            start fresh.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction className="bg-destructive text-destructive-foreground">
                            Clear Memory
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Connected Services</CardTitle>
              <CardDescription>
                Manage your connected integrations — synced through the MCP Pool
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {connectorsData.connectors.length > 0 ? (
                connectorsData.connectors.map((connector) => (
                  <div
                    key={connector.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                        <Globe className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium capitalize">{connector.provider}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Badge
                            variant={connector.status === "connected" ? "default" : "destructive"}
                            className="text-[10px]"
                          >
                            {connector.status}
                          </Badge>
                          {connector.lastSyncTime && (
                            <span>Last sync: {connector.lastSyncTime}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant={connector.status === "connected" ? "outline" : "default"}
                          size="sm"
                        >
                          {connector.status === "connected" ? "Configure" : "Connect"}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {connector.status === "connected"
                          ? "Manage connector settings"
                          : "Set up this integration"}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                ))
              ) : (
                <>
                  {[
                    { name: "Database", icon: Database, desc: "Connect your data sources" },
                    { name: "SSO Provider", icon: Shield, desc: "Single sign-on authentication" },
                    { name: "Webhooks", icon: Webhook, desc: "Automate workflows with webhooks" },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-lg border p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                          <item.icon className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">{item.desc}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        Connect
                      </Button>
                    </div>
                  ))}
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5" />
                API Access
              </CardTitle>
              <CardDescription>Manage API keys and webhook endpoints</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">API Key</label>
                <div className="flex gap-2">
                  <Input value="iw_sk_••••••••••••••••" readOnly className="font-mono text-sm" />
                  <Button variant="outline" size="sm">
                    Regenerate
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Webhook URL</label>
                <Input
                  defaultValue="https://spineworkspace.app/api/webhooks"
                  readOnly
                  className="font-mono text-sm"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
