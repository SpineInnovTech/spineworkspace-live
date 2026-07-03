"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CreditCard,
  Github,
  CheckSquare,
  FileText,
  Bot,
  Webhook,
  ExternalLink,
  RefreshCw,
  Activity,
  MessageSquare,
  Hash,
  Link2,
  Unlink,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react"
import {
  useIntegrations,
  useIntegrationConnect,
  useIntegrationDisconnect,
} from "@/lib/integrations/use-integrations"

const PROVIDERS = [
  {
    id: "slack",
    name: "Slack",
    description: "Channels, messages, and team collaboration",
    icon: MessageSquare,
    color: "bg-[#4A154B]",
    category: "communication",
  },
  {
    id: "discord",
    name: "Discord",
    description: "Server messages and community management",
    icon: Hash,
    color: "bg-[#5865F2]",
    category: "communication",
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Payments, subscriptions, and billing",
    icon: CreditCard,
    color: "bg-purple-500",
    category: "finance",
  },
  {
    id: "razorpay",
    name: "Razorpay",
    description: "Payments and order management",
    icon: CreditCard,
    color: "bg-blue-500",
    category: "finance",
  },
  {
    id: "github",
    name: "GitHub",
    description: "Repositories, issues, and pull requests",
    icon: Github,
    color: "bg-gray-700",
    category: "engineering",
  },
  {
    id: "notion",
    name: "Notion",
    description: "Pages, databases, and workspace content",
    icon: FileText,
    color: "bg-gray-900",
    category: "productivity",
  },
  {
    id: "todoist",
    name: "Todoist",
    description: "Tasks and project management",
    icon: CheckSquare,
    color: "bg-red-500",
    category: "productivity",
  },
  {
    id: "vercel",
    name: "Vercel",
    description: "Deployments and project monitoring",
    icon: Activity,
    color: "bg-black",
    category: "engineering",
  },
  {
    id: "hubspot",
    name: "HubSpot",
    description: "CRM contacts, deals, and pipelines",
    icon: Bot,
    color: "bg-orange-500",
    category: "crm",
  },
  {
    id: "salesforce",
    name: "Salesforce",
    description: "CRM accounts, opportunities, and leads",
    icon: Bot,
    color: "bg-blue-600",
    category: "crm",
  },
]

const STATUS_CONFIG: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: typeof CheckCircle2 }> = {
  active: { label: "Connected", variant: "default", icon: CheckCircle2 },
  connected: { label: "Connected", variant: "default", icon: CheckCircle2 },
  pending: { label: "Pending", variant: "secondary", icon: Loader2 },
  expired: { label: "Expired", variant: "destructive", icon: AlertCircle },
  revoked: { label: "Disconnected", variant: "outline", icon: XCircle },
  not_connected: { label: "Not Connected", variant: "outline", icon: XCircle },
}

export function IntegrationsView() {
  const { integrations, isLoading, refresh } = useIntegrations()
  const { connect, isConnecting } = useIntegrationConnect()
  const { disconnect, isDisconnecting } = useIntegrationDisconnect()
  const [justConnected, setJustConnected] = useState<string | null>(null)
  const [connectError, setConnectError] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const connected = params.get("connected")
    const error = params.get("error")
    const message = params.get("message")

    if (connected) {
      setJustConnected(connected)
      refresh()
      window.history.replaceState({}, "", window.location.pathname)
      setTimeout(() => setJustConnected(null), 5000)
    }
    if (error) {
      setConnectError(message || `Connection failed: ${error}`)
      window.history.replaceState({}, "", window.location.pathname)
      setTimeout(() => setConnectError(null), 8000)
    }
  }, [refresh])

  const getProviderStatus = (providerId: string) => {
    const integration = integrations.find((i) => i.provider === providerId)
    return integration?.status || "not_connected"
  }

  const connectedProviders = PROVIDERS.filter((p) => {
    const status = getProviderStatus(p.id)
    return status === "active" || status === "connected"
  })

  const availableProviders = PROVIDERS.filter((p) => {
    const status = getProviderStatus(p.id)
    return status !== "active" && status !== "connected"
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Integrations</h1>
          <p className="text-muted-foreground">
            Connect your tools to the Continuity Bridge
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refresh()} disabled={isLoading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {justConnected && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 dark:bg-green-950/20 dark:border-green-900 p-3 text-sm">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <span className="text-green-800 dark:text-green-200">
            Successfully connected <strong>{justConnected}</strong>
          </span>
        </div>
      )}

      {connectError && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900 p-3 text-sm">
          <XCircle className="h-4 w-4 text-red-600" />
          <span className="text-red-800 dark:text-red-200">{connectError}</span>
        </div>
      )}

      <Tabs defaultValue="connected" className="space-y-4">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="connected">
            Connected ({connectedProviders.length})
          </TabsTrigger>
          <TabsTrigger value="available">
            Available ({availableProviders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="connected" className="space-y-4">
          {connectedProviders.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Link2 className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="font-medium">No integrations connected</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Connect your first tool from the Available tab
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {connectedProviders.map((provider) => {
                const status = getProviderStatus(provider.id)
                const statusCfg = STATUS_CONFIG[status] || STATUS_CONFIG.not_connected
                const StatusIcon = statusCfg.icon
                const Icon = provider.icon
                const integration = integrations.find((i) => i.provider === provider.id)

                return (
                  <Card key={provider.id} className="border-border/50">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className={`rounded-lg p-2 ${provider.color}`}>
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <Badge variant={statusCfg.variant} className="text-xs">
                          <StatusIcon className="mr-1 h-3 w-3" />
                          {statusCfg.label}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{provider.name}</CardTitle>
                      <CardDescription>{provider.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {integration?.created_at && (
                        <p className="text-xs text-muted-foreground">
                          Connected {new Date(integration.created_at).toLocaleDateString()}
                        </p>
                      )}
                      <div className="flex gap-2">
                        <Button
                          variant="destructive"
                          size="sm"
                          className="flex-1"
                          disabled={isDisconnecting}
                          onClick={async () => {
                            const ok = await disconnect(provider.id)
                            if (ok) refresh()
                          }}
                        >
                          <Unlink className="mr-1 h-3 w-3" />
                          Disconnect
                        </Button>
                        <Button variant="outline" size="sm">
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="available" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {availableProviders.map((provider) => {
              const status = getProviderStatus(provider.id)
              const isPending = status === "pending"
              const Icon = provider.icon

              return (
                <Card key={provider.id} className="border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className={`rounded-lg p-2 ${provider.color} opacity-60`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      {isPending && (
                        <Badge variant="secondary" className="text-xs">
                          <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                          Pending
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-lg">{provider.name}</CardTitle>
                    <CardDescription>{provider.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      className="w-full"
                      disabled={isConnecting || isPending}
                      onClick={() => connect(provider.id)}
                    >
                      {isConnecting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Link2 className="mr-2 h-4 w-4" />
                      )}
                      Connect {provider.name}
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
