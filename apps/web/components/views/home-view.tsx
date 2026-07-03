"use client"

import { useState, useMemo, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import {
  TrendingUp,
  CheckCircle,
  FileText,
  Mail,
  Calendar,
  CheckSquare,
  FolderOpen,
  Clock,
  MoreHorizontal,
  Plus,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Send,
  Archive,
  Star,
  HardDrive,
  File,
  ImageIcon,
  FileSpreadsheet,
  Presentation,
  AlertTriangle,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useTasks, useCalendarEvents, useEmails, useDriveFiles, useActivities, useMetrics } from "@/lib/hooks/use-data"
import { createClient } from "@/lib/supabase/client"
import { WebhookSchedulerWidget } from "@/components/widgets/webhook-scheduler-widget"
import { getGateway } from "@/lib"
import type { WorkspaceDashboard } from "@integratewise/lib"

function getFileIcon(type: string) {
  switch (type) {
    case "spreadsheet":
      return FileSpreadsheet
    case "presentation":
      return Presentation
    case "folder":
      return FolderOpen
    case "image":
      return ImageIcon
    default:
      return File
  }
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return ""
  const date = new Date(dateStr)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  if (date.toDateString() === today.toDateString()) return "Today"
  if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow"
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
}

function formatRelativeTime(dateStr: string) {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 60) return `${diffMins} min ago`
  if (diffHours < 24) return `${diffHours} hours ago`
  if (diffDays === 1) return "Yesterday"
  return `${diffDays} days ago`
}

export function HomeView() {
  // Single dashboard DTO from backend
  const [dashboard, setDashboard] = useState<WorkspaceDashboard | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Legacy hooks (still used for some widgets not in Tier 1)
  const { data: calendarEvents } = useCalendarEvents()
  const { data: emails } = useEmails("inbox")
  const { data: driveFiles } = useDriveFiles()

  // UI state
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [emailTab, setEmailTab] = useState<"inbox" | "sent" | "archive">("inbox")

  // Fetch complete dashboard from backend (single call)
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const gateway = getGateway()
        const data = await gateway.workspace.dashboard()
        setDashboard(data)
      } catch (err) {
        console.error("[v0] Failed to load dashboard:", err)
        setError(err instanceof Error ? err.message : "Failed to load dashboard")
      } finally {
        setIsLoading(false)
      }
    }
    loadDashboard()
  }, [])

  const kpiCards = useMemo(() => {
    if (!dashboard) {
      return [
        { title: "Total Revenue", value: "—", icon: TrendingUp },
        { title: "Active Clients", value: "—", icon: TrendingUp },
        { title: "Pending Tasks", value: "—", icon: TrendingUp },
        { title: "Health Score", value: "—", icon: TrendingUp },
      ]
    }

    return [
      { title: "Total Revenue", value: dashboard.metrics.total_revenue ? `₹${(dashboard.metrics.total_revenue / 100000).toFixed(1)}L` : "—", icon: TrendingUp },
      { title: "Active Clients", value: dashboard.metrics.active_customers?.toString() || "—", icon: TrendingUp },
      { title: "Pending Tasks", value: dashboard.tasks.length.toString(), icon: TrendingUp },
      { title: "Health Score", value: `${dashboard.health_score}%`, icon: TrendingUp },
    ]
  }, [dashboard])

  const toggleTask = async (id: string, currentStatus: string) => {
    const supabase = createClient()
    const newStatus = currentStatus === "done" ? "todo" : "done"
    await supabase.from("tasks").update({ status: newStatus }).eq("id", id)
    mutateTasks()
  }

  const getDaysInMonth = () => {
    const year = selectedDate.getFullYear()
    const month = selectedDate.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const days = []

    for (let i = 0; i < firstDay; i++) {
      days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i)
    }
    return days
  }

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  const pendingTaskCount = tasks?.filter((t: any) => t.status !== "done").length || 0

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">HOME</h1>
      </div>

      {/* Top Row: Health Score + AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Health Score Card */}
        <Card className="bg-secondary text-secondary-foreground">
          <CardContent className="p-6 flex items-center gap-6">
            {isLoading ? (
              <div className="flex items-center gap-3 w-full">
                <Skeleton className="w-1 h-16 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-12 w-24" />
                </div>
                <Skeleton className="h-12 w-12 rounded-full" />
              </div>
            ) : error ? (
              <div className="flex items-center gap-3 w-full">
                <AlertTriangle className="h-8 w-8 text-destructive flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-secondary-foreground/70">Error Loading</p>
                  <p className="text-xs text-destructive/80">{error}</p>
                </div>
              </div>
            ) : dashboard ? (
              <>
                <div className="flex items-center gap-3">
                  <div className="w-1 h-16 bg-primary rounded-full" />
                  <div>
                    <p className="text-sm text-secondary-foreground/70">Health Score</p>
                    <p className="text-5xl font-bold">{dashboard.health_score}/100</p>
                  </div>
                </div>
                <div className={cn(
                  "h-12 w-12 rounded-full border-4 flex items-center justify-center ml-auto",
                  dashboard.health_score >= 70 ? "border-primary" : "border-amber-500"
                )}>
                  {dashboard.health_score >= 70 ? (
                    <CheckCircle className="h-6 w-6 text-primary" />
                  ) : (
                    <AlertTriangle className="h-6 w-6 text-amber-500" />
                  )}
                </div>
              </>
            ) : null}
          </CardContent>
        </Card>

        {/* AI Insights Card */}
        <Card className="bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">AI Insights</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-4 w-full" />
                ))}
              </div>
            ) : error ? (
              <div className="text-xs text-destructive/80 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                {error}
              </div>
            ) : !dashboard || dashboard.insights.length === 0 ? (
              <p className="text-sm text-muted-foreground">No insights available</p>
            ) : (
              <ul className="space-y-2">
                {dashboard.insights.slice(0, 3).map((insight) => (
                  <li key={insight.id} className="flex items-start gap-2 text-sm">
                    <span className={cn(
                      "h-1.5 w-1.5 rounded-full mt-1 flex-shrink-0",
                      insight.type === "risk" && "bg-destructive",
                      insight.type === "trend" && "bg-foreground",
                      insight.type === "opportunity" && "bg-emerald-500",
                      insight.type === "metric" && "bg-primary",
                    )} />
                    <span className="text-muted-foreground">{insight.title}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.title} className="bg-secondary border-2 border-primary/30 text-secondary-foreground">
            <CardContent className="p-5">
              <p className="text-sm text-secondary-foreground/70 mb-1">{kpi.title}</p>
              <p className="text-3xl font-bold">{kpi.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tasks Panel */}
        <Card className="bg-card">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-primary" />
                Tasks
              </CardTitle>
              <CardDescription>
                {dashboard ? dashboard.tasks.filter(t => t.status === "pending").length : 0} pending
              </CardDescription>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Plus className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
              : !dashboard || dashboard.tasks.length === 0
              ? <p className="text-sm text-muted-foreground">No tasks</p>
              : dashboard.tasks.slice(0, 5).map((task) => (
                  <div
                    key={task.id}
                    className={cn(
                      "flex items-start gap-3 p-3 rounded-lg transition-colors",
                      task.status === "completed" ? "bg-muted/30" : "bg-muted/50 hover:bg-muted",
                    )}
                  >
                    <Checkbox
                      checked={task.status === "completed"}
                      className="mt-0.5"
                      disabled
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          task.status === "completed" && "line-through text-muted-foreground",
                        )}
                      >
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant="secondary"
                          className={cn(
                            "text-xs",
                            task.priority === "high" && "bg-rose-500/10 text-rose-500",
                            task.priority === "medium" && "bg-amber-500/10 text-amber-500",
                            task.priority === "low" && "bg-emerald-500/10 text-emerald-500",
                          )}
                        >
                          {task.priority}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{formatDate(task.due_date)}</span>
                      </div>
                    </div>
                  </div>
                ))}
          </CardContent>
        </Card>

        {/* Calendar Panel */}
        <Card className="bg-card">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                Calendar
              </CardTitle>
              <CardDescription>
                {monthNames[selectedDate.getMonth()]} {selectedDate.getFullYear()}
              </CardDescription>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 mb-3">
              {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
                <div key={i} className="text-center text-xs font-medium text-muted-foreground py-1">
                  {day}
                </div>
              ))}
              {getDaysInMonth().map((day, i) => (
                <div
                  key={i}
                  className={cn(
                    "text-center text-xs py-1.5 rounded",
                    day === new Date().getDate() &&
                      selectedDate.getMonth() === new Date().getMonth() &&
                      "bg-primary text-primary-foreground font-medium",
                    day && day !== new Date().getDate() && "hover:bg-muted cursor-pointer",
                  )}
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-3 space-y-2">
              <p className="text-xs font-medium text-muted-foreground mb-2">Today&apos;s Schedule</p>
              {!calendarEvents
                ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
                : calendarEvents.slice(0, 3).map((event: any) => (
                    <div key={event.id} className="flex items-center gap-2 text-sm">
                      <div
                        className={cn(
                          "w-1 h-8 rounded-full",
                          event.event_type === "meeting" && "bg-primary",
                          event.event_type === "call" && "bg-amber-500",
                          event.event_type === "break" && "bg-muted-foreground",
                          event.event_type === "focus" && "bg-emerald-500",
                        )}
                      />
                      <div className="flex-1">
                        <p className="font-medium text-card-foreground">{event.title}</p>
                        <p className="text-xs text-muted-foreground">{formatTime(event.start_time)}</p>
                      </div>
                    </div>
                  ))}
            </div>
          </CardContent>
        </Card>

        {/* Email Panel */}
        <Card className="bg-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                Email
              </CardTitle>
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                {emails?.filter((e: any) => !e.is_read).length || 0} new
              </Badge>
            </div>
            <div className="flex gap-1 mt-2">
              {[
                { id: "inbox" as const, icon: Inbox, label: "Inbox" },
                { id: "sent" as const, icon: Send, label: "Sent" },
                { id: "archive" as const, icon: Archive, label: "Archive" },
              ].map((tab) => (
                <Button
                  key={tab.id}
                  variant={emailTab === tab.id ? "secondary" : "ghost"}
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => setEmailTab(tab.id)}
                >
                  <tab.icon className="h-3 w-3 mr-1" />
                  {tab.label}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {!emails
              ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)
              : emails.slice(0, 4).map((email: any) => (
                  <div
                    key={email.id}
                    className={cn(
                      "p-3 rounded-lg cursor-pointer transition-colors",
                      !email.is_read ? "bg-primary/5 hover:bg-primary/10" : "bg-muted/30 hover:bg-muted/50",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {email.is_starred && <Star className="h-3 w-3 text-amber-500 fill-amber-500" />}
                          <span className={cn("text-sm", !email.is_read && "font-semibold")}>{email.sender_name}</span>
                        </div>
                        <p className={cn("text-sm truncate", !email.is_read ? "font-medium" : "text-muted-foreground")}>
                          {email.subject}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{email.preview}</p>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatTime(email.received_at)}
                      </span>
                    </div>
                  </div>
                ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activities Panel */}
        <Card className="bg-card">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                Recent Activity
              </CardTitle>
              <CardDescription>Your latest actions across the system</CardDescription>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
              : !dashboard || dashboard.activity.length === 0
              ? <p className="text-sm text-muted-foreground">No recent activity</p>
              : dashboard.activity.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div
                      className={cn(
                        "h-8 w-8 rounded-full flex items-center justify-center",
                        activity.entity_type === "task" && "bg-emerald-500/10 text-emerald-500",
                        activity.entity_type === "email" && "bg-blue-500/10 text-blue-500",
                        activity.entity_type === "document" && "bg-amber-500/10 text-amber-500",
                        activity.entity_type === "event" && "bg-primary/10 text-primary",
                        activity.entity_type === "file" && "bg-violet-500/10 text-violet-500",
                      )}
                    >
                      {activity.entity_type === "task" && <CheckSquare className="h-4 w-4" />}
                      {activity.entity_type === "email" && <Mail className="h-4 w-4" />}
                      {activity.entity_type === "document" && <FileText className="h-4 w-4" />}
                      {activity.entity_type === "event" && <Calendar className="h-4 w-4" />}
                      {activity.entity_type === "file" && <HardDrive className="h-4 w-4" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-card-foreground">
                        {activity.action} {activity.entity_name}
                      </p>
                      <p className="text-xs text-muted-foreground">{activity.entity_type}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{formatRelativeTime(activity.timestamp)}</span>
                  </div>
                ))}
          </CardContent>
        </Card>

        {/* Webhook Scheduler Widget */}
        <WebhookSchedulerWidget />
      </div>

      {/* Recent Documents */}
      <Card className="bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Recent Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {!driveFiles
              ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
              : driveFiles
                  .filter((f: any) => f.file_type === "document")
                  .slice(0, 3)
                  .map((doc: any) => (
                    <div
                      key={doc.id}
                      className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/20"
                    >
                      <FileText className="h-8 w-8 text-muted-foreground" />
                      <span className="text-sm font-medium truncate">{doc.name}</span>
                    </div>
                  ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
