"use client";

import { useParams } from "next/navigation";
import { useDepartment } from "@/components/providers/department-provider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function WorkViewPage() {
  const params = useParams();
  const viewSegments = params.view as string[];
  const { department, profile, isDepartmentResolved } = useDepartment();
  const viewPath = viewSegments.join("/");
  const view = profile?.selectedView;

  if (
    !isDepartmentResolved ||
    !profile ||
    profile.status !== "configured" ||
    !view ||
    view.path !== viewPath
  ) {
    return (
      <div className="p-6">
        <h1 className="mb-2 text-2xl font-bold">View Not Available</h1>
        <p className="text-muted-foreground">
          This route is not present in the server-resolved projection profile.
        </p>
      </div>
    );
  }

  const groups = [
    ["Skills", profile.skills],
    ["Agents", profile.agents],
    ["Workflows", profile.workflows],
    ["Pipelines", profile.pipelines],
  ] as const;

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="mb-2 text-3xl font-bold tracking-tight">{view.label}</h1>
        <p className="text-muted-foreground">{view.description}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>
            {department?.name} — {view.label}
          </CardTitle>
          <CardDescription>
            {view.kind} projection — {view.entity} entity
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {groups.map(
            ([label, bindings]) =>
              bindings.length > 0 && (
                <section key={label}>
                  <p className="mb-1 text-xs font-medium text-muted-foreground">{label}</p>
                  <div className="flex flex-wrap gap-1">
                    {bindings.map((binding) => (
                      <span key={binding.id} className="rounded-full bg-muted px-2 py-0.5 text-xs">
                        {binding.label}
                      </span>
                    ))}
                  </div>
                </section>
              )
          )}
          {profile.capabilities.length > 0 && (
            <section>
              <p className="mb-1 text-xs font-medium text-muted-foreground">Capabilities</p>
              <div className="flex flex-wrap gap-1">
                {profile.capabilities.map((capability) => (
                  <span key={capability} className="rounded-full bg-muted px-2 py-0.5 text-xs">
                    {capability}
                  </span>
                ))}
              </div>
            </section>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
