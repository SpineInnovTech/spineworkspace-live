"use client";

import { useEffect, useState } from "react";
import { Tenant } from "@/lib/data/types";
import { getDataProvider } from "@/lib/data";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface TenantPickerProps {
  initialTenants?: Tenant[];
}

export default function TenantPicker({ initialTenants }: TenantPickerProps = {}) {
  const [tenants, setTenants] = useState<Tenant[]>(
    initialTenants ? initialTenants.filter((t) => t.status === "active") : []
  );
  const [isLoading, setIsLoading] = useState(!initialTenants);

  useEffect(() => {
    const loadTenants = async () => {
      try {
        const provider = getDataProvider();
        const allTenants = await provider.tenants.listAll();
        // Filter to active tenants only
        const activeTenants = allTenants.filter((t) => t.status === "active");
        setTenants(activeTenants);
      } catch (error) {
        console.error("Failed to load tenants:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadTenants();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <div className="h-10 w-40 bg-muted rounded-lg mx-auto mb-4 animate-pulse"></div>
            <div className="h-6 w-96 bg-muted rounded mx-auto animate-pulse"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Navigation */}
      <nav className="border-b border-border/50 sticky top-0 z-50 backdrop-blur-md bg-background/95">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">IntegrateWise</span>
          </div>
          <p className="text-sm text-muted-foreground">Select your workspace</p>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Choose Your Workspace</h1>
          <p className="text-lg text-muted-foreground">
            Select a workspace to continue or create a new one
          </p>
        </div>

        {tenants.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">📭</div>
            <h2 className="text-2xl font-semibold mb-2">No workspaces found</h2>
            <p className="text-muted-foreground mb-8">
              You don&apos;t have access to any workspaces yet. Contact your administrator or create
              a new workspace.
            </p>
            <Button asChild>
              <Link href="/auth/sign-in">Sign In</Link>
            </Button>
          </div>
        ) : (
          <>
            {/* Workspace Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
              {tenants.map((tenant) => (
                <Link
                  key={tenant.id}
                  href={`http://${tenant.slug}.localhost:3000`}
                  className="group"
                >
                  <div className="h-full p-6 rounded-lg border border-border hover:border-primary/50 bg-card hover:bg-primary/5 transition-all duration-200 cursor-pointer">
                    {/* Tenant Logo & Name */}
                    <div className="flex items-start gap-4 mb-4">
                      {tenant.branding?.logoUrl && (
                        <div className="text-4xl flex-shrink-0">{tenant.branding.logoUrl}</div>
                      )}
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                          {tenant.name}
                        </h3>
                        <p className="text-sm text-muted-foreground capitalize">
                          {tenant.industry}
                        </p>
                      </div>
                    </div>

                    {/* Tagline */}
                    {tenant.branding?.tagline && (
                      <p className="text-sm text-muted-foreground mb-4">
                        {tenant.branding.tagline}
                      </p>
                    )}

                    {/* Status Badge */}
                    <div className="flex items-center gap-2 pt-4 border-t border-border/50">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{
                          background:
                            tenant.status === "active"
                              ? "#10B981"
                              : tenant.status === "provisioning"
                                ? "#F59E0B"
                                : "#EF4444",
                        }}
                      ></span>
                      <span className="text-xs text-muted-foreground capitalize">
                        {tenant.status}
                      </span>
                    </div>

                    {/* Arrow Indicator */}
                    <div className="mt-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all">
                      →
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Create Workspace CTA */}
            <div className="text-center pt-8 border-t border-border/50">
              <h2 className="text-xl font-semibold mb-2">Don&apos;t see your workspace?</h2>
              <p className="text-muted-foreground mb-6">
                Create a new workspace or request access from your team admin
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild variant="outline">
                  <Link href="/auth/sign-in">Request Access</Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-muted/20 mt-20 px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between text-sm text-muted-foreground">
          <p>&copy; 2026 IntegrateWise. All rights reserved.</p>
          <div className="flex gap-6 mt-4 sm:mt-0">
            <Link href="#" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Terms
            </Link>
            <Link href="#" className="hover:text-foreground transition-colors">
              Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
