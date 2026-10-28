"use client";

import { MessageSquare, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTwinOpen } from "@/lib/twin-context";
import { cn } from "@/lib/utils";

/** Compatibility entry for legacy views; the shared AI Workbench owns conversation and authority. */
export function CognitiveTwinChat({ className }: { className?: string }) {
  const openTwin = useTwinOpen();
  return <Card className={cn("border-border/50 bg-card shadow-lg", className)}>
    <CardHeader>
      <CardTitle className="flex items-center gap-2"><MessageSquare className="h-5 w-5" />Twin</CardTitle>
      <CardDescription>Continue with your workspace context.</CardDescription>
    </CardHeader>
    <CardContent>
      <Button onClick={() => openTwin?.()} disabled={!openTwin}>Open Twin<ArrowRight className="ml-2 h-4 w-4" /></Button>
      {!openTwin && <p role="status" className="mt-2 text-sm text-muted-foreground">Open your workspace to use Twin.</p>}
    </CardContent>
  </Card>;
}
