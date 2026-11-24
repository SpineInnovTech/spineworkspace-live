"use client";

import { Panel, Badge, Button, Tabs, TabsList, TabsTrigger, TabsContent } from "@spineworkspace/design-system/primitives";
import { visibleGroupsForRole, visibleGroupsForSurface, CUSTOMER_NAV_GROUPS, CONTROL_NAV_GROUP, type NavGroup } from "@/lib/navigation-catalog";

interface UnifiedLauncherProps {
  profile: string;
  surface?: "customer-platform" | "platform-administration" | "internal-control" | "human-workbench" | "twin-workbench";
  onNavigate: (route: string) => void;
}

export function UnifiedLauncher({ profile, surface = "customer-platform", onNavigate }: UnifiedLauncherProps) {
  const customerGroups = visibleGroupsForSurface(CUSTOMER_NAV_GROUPS, profile, surface);
  const controlGroup = surface === "internal-control" ? [CONTROL_NAV_GROUP] : [];
  const allGroups = [...customerGroups, ...controlGroup];

  return (
    <Panel title="Unified Launcher" description={`Surface: ${surface} | Profile: ${profile}`}>
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="customer">Customer Platform</TabsTrigger>
          <TabsTrigger value="admin">Platform Admin</TabsTrigger>
          <TabsTrigger value="control">Control Board</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <div className="space-y-4 mt-4">
            {allGroups.map((group) => (
              <div key={group.id} className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 border-b flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{group.surface}</Badge>
                    <Badge variant="outline">{group.module}</Badge>
                  </div>
                  <span className="text-sm text-muted-foreground">{group.destinations.length} destinations</span>
                </div>
                <div className="p-4 space-y-2">
                  {group.destinations.map((dest) => (
                    <div key={dest.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors"
                      onClick={() => onNavigate(dest.route)}>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-xs">{dest.surface}</Badge>
                        <Badge variant="outline" className="text-xs">{dest.module}</Badge>
                        <span className="font-medium">{dest.label}</span>
                        <span className="text-sm text-muted-foreground">{dest.route}</span>
                        {dest.roles.length > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {dest.roles.join(", ")}
                          </Badge>
                        )}
                        {dest.contractName && (
                          <Badge variant="secondary" className="text-xs border-blue-200 text-blue-800 bg-blue-50">
                            Contract: {dest.contractName}
                          </Badge>
                        )}
                      </div>
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onNavigate(dest.route); }}>
                        Open
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="customer">
          <div className="space-y-4 mt-4">
            {customerGroups.map((group) => (
              <div key={group.id} className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 border-b flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{group.module}</Badge>
                  </div>
                  <span className="text-sm text-muted-foreground">{group.destinations.length} destinations</span>
                </div>
                <div className="p-4 space-y-2">
                  {group.destinations.map((dest) => (
                    <div key={dest.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors"
                      onClick={() => onNavigate(dest.route)}>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-xs">{dest.module}</Badge>
                        <span className="font-medium">{dest.label}</span>
                        <span className="text-sm text-muted-foreground">{dest.route}</span>
                        {dest.contractName && (
                          <Badge variant="secondary" className="text-xs border-blue-200 text-blue-800 bg-blue-50">
                            Contract: {dest.contractName}
                          </Badge>
                        )}
                      </div>
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onNavigate(dest.route); }}>
                        Open
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="admin">
          <div className="space-y-4 mt-4">
            {allGroups
              .filter(g => g.surface === "platform-administration")
              .map((group) => (
                <div key={group.id} className="border rounded-lg overflow-hidden">
                  <div className="bg-gray-50 px-4 py-3 border-b flex items-center justify-between">
                    <Badge variant="outline">{group.module}</Badge>
                    <span className="text-sm text-muted-foreground">{group.destinations.length} destinations</span>
                  </div>
                  <div className="p-4 space-y-2">
                    {group.destinations.map((dest) => (
                      <div key={dest.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors"
                        onClick={() => onNavigate(dest.route)}>
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="text-xs">{dest.module}</Badge>
                          <span className="font-medium">{dest.label}</span>
                          <span className="text-sm text-muted-foreground">{dest.route}</span>
                          {dest.contractName && (
                            <Badge variant="secondary" className="text-xs border-blue-200 text-blue-800 bg-blue-50">
                              Contract: {dest.contractName}
                            </Badge>
                          )}
                        </div>
                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onNavigate(dest.route); }}>
                          Open
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="control">
          <div className="space-y-4 mt-4">
            {controlGroup.map((group) => (
              <div key={group.id} className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 border-b flex items-center justify-between">
                  <Badge variant="outline">Control Board</Badge>
                  <span className="text-sm text-muted-foreground">{group.destinations.length} destinations</span>
                </div>
                <div className="p-4 space-y-2">
                  {group.destinations.map((dest) => (
                    <div key={dest.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors"
                      onClick={() => onNavigate(dest.route)}>
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{dest.label}</span>
                        <span className="text-sm text-muted-foreground">{dest.route}</span>
                      </div>
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onNavigate(dest.route); }}>
                        Open
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </Panel>
  );
}