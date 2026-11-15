import { NextResponse } from "next/server";
import type { DeploymentProfile, ProfileConfig } from "@/lib/contexts/profile-context";
import { resolveActor } from "@/lib/server/session";

const PROFILE_CONFIGS: Record<DeploymentProfile, ProfileConfig> = {
  dev: {
    profile: "dev",
    region: "local",
    tlsVersion: "TLS 1.2+",
    mTLSEnabled: false,
    tenantIsolation: true,
    dataCenter: "local-miniflare",
    backupDataCenter: "local-sqlite",
  },
  "customer-zero": {
    profile: "customer-zero",
    region: "us-east (Cloudflare Staging)",
    tlsVersion: "TLS 1.3 + mTLS",
    mTLSEnabled: true,
    tenantIsolation: true,
    dataCenter: "cloudflare-iad-test",
    backupDataCenter: "neon-staging-us-east-1",
  },
  "external-users": {
    profile: "external-users",
    region: "global-edge (Cloudflare Enterprise)",
    tlsVersion: "TLS 1.3 + mTLS + pinning",
    mTLSEnabled: true,
    tenantIsolation: true,
    dataCenter: "cloudflare-multi-region",
    backupDataCenter: "neon-primary-us-east-1",
  },
};

export async function GET(request: Request, { params }: { params: Promise<{ profile: string }> }) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { profile } = await params;
  const config = PROFILE_CONFIGS[profile as DeploymentProfile];

  if (!config) {
    return NextResponse.json({ error: "Invalid deployment profile" }, { status: 404 });
  }

  return NextResponse.json(config);
}
