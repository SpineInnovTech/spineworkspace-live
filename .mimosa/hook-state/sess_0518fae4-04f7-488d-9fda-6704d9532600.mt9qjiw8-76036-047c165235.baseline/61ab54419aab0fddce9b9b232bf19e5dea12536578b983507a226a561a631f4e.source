"use client";

import { ReactNode } from "react";
import type { ResolvedWorkView } from "@/lib/work/router";
import { AlertCircle, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface WorkViewScaffoldProps {
  view: ResolvedWorkView;
  sections: Record<string, ReactNode>;
  impersonatingAs?: string;
}

export function WorkViewScaffold({ view, sections, impersonatingAs }: WorkViewScaffoldProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Non-production banner */}
      {view.environmentBadge.variant !== "default" && (
        <div className="bg-warning/10 border-b border-warning text-warning px-4 py-3 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm font-medium">
            This is a <strong>{view.environmentBadge.label}</strong> environment
          </span>
        </div>
      )}

      {/* Impersonation banner */}
      {impersonatingAs && (
        <div className="bg-blue-50 dark:bg-blue-950 border-b border-blue-200 dark:border-blue-800 text-foreground px-4 py-3 flex items-center gap-2">
          <Zap className="w-4 h-4" />
          <span className="text-sm font-medium">
            Previewing as: <strong>{impersonatingAs}</strong>
          </span>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">{view.title}</h1>
              <p className="text-muted-foreground mt-1">{view.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-medium",
                  view.environmentBadge.variant === "default"
                    ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100"
                    : view.environmentBadge.variant === "warning"
                      ? "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-100"
                      : "bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100"
                )}
              >
                {view.environmentBadge.label}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Sections grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {view.sections.map((section) => {
            const sectionContent = sections[section.id];
            return (
              <div
                key={section.id}
                className="bg-card border border-border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-start gap-3 mb-4">
                    <div className="text-2xl">{section.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{section.label}</h3>
                      {section.description && (
                        <p className="text-sm text-muted-foreground mt-1">{section.description}</p>
                      )}
                    </div>
                  </div>

                  {/* Section content */}
                  <div className="mt-4">
                    {sectionContent ? (
                      sectionContent
                    ) : (
                      <div className="text-sm text-muted-foreground p-4 bg-secondary rounded text-center">
                        Section not implemented
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty state */}
        {view.sections.length === 0 && (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No sections available</h3>
            <p className="text-muted-foreground">
              You don&apos;t have access to any sections in this workspace. Check your permissions
              in Settings.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
