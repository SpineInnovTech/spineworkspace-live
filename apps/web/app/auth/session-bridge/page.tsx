import { neonAuthBaseUrlFromEnv } from "@spineworkspace/types";
import { sessionBridgeOrigins } from "@/lib/auth/session-bridge-config";
import { SessionBridgeClient } from "./session-bridge-client";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default function SessionBridgePage() {
  return <SessionBridgeClient authUrl={neonAuthBaseUrlFromEnv({ NEON_AUTH_URL: process.env.NEON_AUTH_URL, NEON_AUTH_BASE_URL: process.env.NEON_AUTH_BASE_URL, NEXT_PUBLIC_NEON_AUTH_URL: process.env.NEXT_PUBLIC_NEON_AUTH_URL })} allowedOrigins={sessionBridgeOrigins(process.env)} />;
}
