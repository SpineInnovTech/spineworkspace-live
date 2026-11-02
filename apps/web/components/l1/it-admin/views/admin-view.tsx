"use client"

import { useState } from "react"
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Users,
  Shield,
  Settings,
  UserPlus,
  Search,
  MoreVertical,
  CheckCircle,
  XCircle, 
  Activity} from "lucide-react"
import { cn } from "@/lib/utils"
import { shouldRenderView } from "@/lib/projection-state"
import { ProjectionStateView } from "@/components/projections/projection-state-view"

type AdminUserRow = {
  id: string
  name: string
  email: string
  role: string
  status: string
  lastActive: string
  permissions: string
}

export function AdminView() {
  const { status } = useHydrateProjection<Record<string, unknown>>("admin")
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState<"users" | "settings" | "system">("users")

  const directoryUsers: AdminUserRow[] = []

  const filteredUsers = directoryUsers.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const getRoleBadge = (role: string) => {
    const variants: Record<string, string> = {
      Owner: "bg-primary/10 text-primary border-primary/30",
      Admin: "bg-primary/10 text-primary dark:text-blue-400 border-primary/30",
      Manager: "bg-success/10 text-[var(--iw-spine)] dark:text-green-400 border-success/30",
      Member: "bg-muted text-muted-foreground border-border",
      Viewer: "bg-warning/10 text-warning dark:text-amber-400 border-warning/30"}
    return variants[role] || variants.Member
  }

  const getStatusIcon = (status: string) => {
    return status === "active" ? (
      <CheckCircle className="h-4 w-4 text-[var(--iw-spine)]" />
    ) : (
      <XCircle className="h-4 w-4 text-muted-foreground" />
    )
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="space-y-2 pb-6 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-primary flex-shrink-0" />
              <h1 className="text-3xl font-bold text-foreground tracking-tight">
                Admin Panel
              </h1>
            </div>
            <p className="text-base text-muted-foreground max-w-3xl">
              User management, permissions, and system settings
            </p>
          </div>
          <Button>
            <UserPlus className="h-4 w-4 mr-2" />
            Invite User
          </Button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 mt-4">
          {[
            { id: "users", label: "Users & Roles", icon: Users },
            { id: "settings", label: "System Settings", icon: Settings },
            { id: "system", label: "System Health", icon: Activity },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-2",
                activeTab === tab.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
              )}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {activeTab === "users" && (
          <div className="space-y-8">
            {/* Search and Filters */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-4 items-center">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Search users by name or email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <Button variant="outline">Filter by Role</Button>
                  <Button variant="outline">Filter by Status</Button>
                </div>
              </CardContent>
            </Card>

            {/* Users Table */}
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
              </CardHeader>
              <CardContent>
                {!shouldRenderView(status) || filteredUsers.length === 0 ? (
                  <ProjectionStateView
                    state={shouldRenderView(status) ? "empty" : status.state}
                    message={
                      status.message ??
                      "Workspace members appear when One Access / Descope directory read is bound to this admin surface."
                    }
                  />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Permissions</TableHead>
                        <TableHead>Last Active</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{user.name}</div>
                              <div className="text-sm text-muted-foreground">{user.email}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={cn("border-2", getRoleBadge(user.role))}>
                              {user.role}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(user.status)}
                              <span className="capitalize">{user.status}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">{user.permissions}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{user.lastActive}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            {/* Role Permissions Matrix */}
            <Card>
              <CardHeader>
                <CardTitle>Role Permissions Matrix</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { role: "Owner", permissions: ["Full access", "Billing", "Delete workspace", "User management"] },
                    { role: "Admin", permissions: ["Full access", "User management", "Settings"] },
                    { role: "Manager", permissions: ["Data access", "Limited settings", "Team management"] },
                    { role: "Member", permissions: ["Standard access", "Assigned lens"] },
                    { role: "Viewer", permissions: ["Read-only access"] },
                    { role: "Guest", permissions: ["Limited access", "Specific entities"] },
                  ].map((role) => (
                    <div key={role.role} className="flex items-start gap-4 p-4 border rounded-lg">
                      <div className="w-24">
                        <Badge variant="outline" className={cn("border-2", getRoleBadge(role.role))}>
                          {role.role}
                        </Badge>
                      </div>
                      <div className="flex-1 flex flex-wrap gap-2">
                        {role.permissions.map((perm, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {perm}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "settings" && (
          <Card>
            <CardContent className="pt-6">
              <ProjectionStateView
                state={shouldRenderView(status) ? "empty" : status.state}
                message="System settings cards appear when platform admin APIs are bound — no fixture configuration rows."
              />
            </CardContent>
          </Card>
        )}

        {activeTab === "system" && (
          <Card>
            <CardContent className="pt-6">
              <ProjectionStateView
                state={shouldRenderView(status) ? "empty" : status.state}
                message="System health metrics appear when gateway observability read is bound — no fabricated uptime or connection counts."
              />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
