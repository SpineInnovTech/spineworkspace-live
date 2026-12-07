#!/usr/bin/env node
/**
 * Mint a development-only Platform Console session JWT for local browser proofs.
 * Requires PLATFORM_CONSOLE_LOCAL_FIXTURE=1, a loopback Gateway,
 * PLATFORM_CONSOLE_FIXTURE_SECRET and NEON_AUTH_URL.
 */
import crypto from "node:crypto";
import { Buffer } from "node:buffer";

const KID = "platform-local-fixture-hs256";
const SUB = "principal-demo";

function base64Url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function signHs256(signingInput, secret) {
  return base64Url(crypto.createHmac("sha256", secret).update(signingInput).digest());
}

function resolveBaseUrl() {
  const raw =
    process.env.NEON_AUTH_URL || process.env.NEON_AUTH_BASE_URL || process.env.NEXT_PUBLIC_NEON_AUTH_URL || "";
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed.startsWith("https://")) {
    console.error("NEON_AUTH_URL must be a https One Auth base URL");
    process.exit(1);
  }
  return trimmed;
}

const gateway = process.env.IW_GATEWAY_URL || process.env.GATEWAY_URL || process.env.NEXT_PUBLIC_IW_API_URL;
const gatewayHost = URL.canParse(gateway ?? "") ? new URL(gateway).hostname : "";
if (process.env.NODE_ENV === "production" || process.env.PLATFORM_CONSOLE_LOCAL_FIXTURE !== "1" ||
    !["127.0.0.1", "localhost"].includes(gatewayHost)) {
  console.error("Fixture token minting requires non-production fixture mode and a loopback Gateway");
  process.exit(1);
}

const secret = process.env.PLATFORM_CONSOLE_FIXTURE_SECRET;
if (!secret || secret.length < 16) {
  console.error("PLATFORM_CONSOLE_FIXTURE_SECRET must be at least 16 characters");
  process.exit(1);
}

const baseUrl = resolveBaseUrl();
const now = Math.floor(Date.now() / 1000);
const exp = now + (Number(process.env.PLATFORM_CONSOLE_FIXTURE_TTL) || 8 * 60 * 60);
const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT", kid: KID }));
const payload = base64Url(
  JSON.stringify({ sub: SUB, iss: baseUrl, aud: baseUrl, exp, iat: now, tenants: ["tenant-demo"] }),
);
const signingInput = `${header}.${payload}`;
const token = `${signingInput}.${signHs256(signingInput, secret)}`;
process.stdout.write(`${token}\n`);
