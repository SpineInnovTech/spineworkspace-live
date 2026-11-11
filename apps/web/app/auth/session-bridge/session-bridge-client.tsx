"use client";
import { useEffect } from "react";
import { mountSessionBridgeOwner } from "@/lib/auth/session-bridge-owner";

export function SessionBridgeClient({ authUrl, allowedOrigins }: { authUrl: string | null; allowedOrigins: string[] }) {
  useEffect(() => mountSessionBridgeOwner({ authUrl, allowedOrigins }), [authUrl, allowedOrigins]);
  return null;
}
