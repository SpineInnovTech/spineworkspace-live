"use client";

import Image from "next/image";
import { AppWindow, Network } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@spineworkspace/design-system";

const modes = {
  application: {
    label: "Application mode",
    icon: AppWindow,
    title: "Structured views for the work in motion",
    body: "Move through Home, My Work, Inbox, Tasks, My Queue, Approvals and Business Context without rebuilding the story in every tool.",
    src: "/images/workbench/account-success/dashboard.webp",
    alt: "Actual SpineWorkspace Account Success dashboard shown with illustrative application data.",
  },
  canvas: {
    label: "Canvas mode",
    icon: Network,
    title: "A flexible surface for connected thinking",
    body: "Compose documents, tables and relationship views while keeping source context, permissions and evidence attached to the work.",
    src: "/images/workbench/canvas/graph-20261015.webp",
    alt: "Actual SpineWorkspace Canvas graph shown with illustrative application data.",
  },
} as const;

export function WorkbenchModeTabs() {
  return (
    <Tabs defaultValue="application" className="gap-6">
      <TabsList className="h-auto w-full justify-start overflow-x-auto bg-muted/70 p-1 sm:w-fit">
        {Object.entries(modes).map(([value, mode]) => {
          const Icon = mode.icon;
          return (
            <TabsTrigger key={value} value={value} className="min-h-10 px-4">
              <Icon aria-hidden="true" />
              {mode.label}
            </TabsTrigger>
          );
        })}
      </TabsList>
      {Object.entries(modes).map(([value, mode]) => (
        <TabsContent key={value} value={value}>
          <div className="grid overflow-hidden rounded-xl border bg-card shadow-lg lg:grid-cols-3">
            <div className="relative aspect-[16/10] min-h-64 overflow-hidden border-b bg-muted lg:col-span-2 lg:border-b-0 lg:border-r">
              <Image
                src={mode.src}
                alt={mode.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 70vw"
                className="object-cover object-top"
              />
            </div>
            <div className="flex flex-col justify-center gap-3 p-6 lg:p-8">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
                Actual product capture · sample data
              </p>
              <p className="text-xl font-semibold tracking-tight text-foreground">{mode.title}</p>
              <p className="text-sm leading-7 text-muted-foreground">{mode.body}</p>
            </div>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
