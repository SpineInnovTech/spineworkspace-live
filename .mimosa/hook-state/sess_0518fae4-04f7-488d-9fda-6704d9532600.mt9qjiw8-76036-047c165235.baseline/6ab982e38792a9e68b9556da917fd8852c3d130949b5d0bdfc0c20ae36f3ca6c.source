"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function WorkspaceNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl font-bold text-primary mb-4">404</div>
        <h1 className="text-3xl font-bold mb-3">Workspace Not Found</h1>
        <p className="text-muted-foreground mb-8">
          The workspace you&apos;re looking for doesn&apos;t exist or may have been deactivated.
        </p>

        <div className="space-y-3">
          <Link href="/" className="block">
            <Button className="w-full">Go to Home</Button>
          </Link>
          <Link href="/" className="block">
            <Button variant="outline" className="w-full">
              Browse Available Workspaces
            </Button>
          </Link>
        </div>

        <p className="text-sm text-muted-foreground mt-8">
          If you think this is a mistake, please{" "}
          <Link href="/" className="text-primary hover:underline">
            contact support
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
