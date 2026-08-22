"use client";

import React, { useState } from "react";
import { 
  Shield, 
  Key, 
  Lock, 
  CheckCircle2, 
  RefreshCw, 
  UserCheck, 
  AlertCircle, 
  Smartphone,
  Globe,
  Database,
  Terminal,
  Clock
} from "lucide-react";
import { DomainEntry } from "@/lib/domain-registry";

export function AuthProjectionView({ domain, onSignalTwin }: { domain: DomainEntry; onSignalTwin: (msg: string) => void }) {
  const [rotatedKeys, setRotatedKeys] = useState(false);
  const [activeSessions, setActiveSessions] = useState([
    { id: "sess_9921", user: "Sarah Chen (VP Eng)", ip: "192.0.2.45", location: "San Francisco, US", device: "MacBook Pro • TouchID Passkey", status: "ACTIVE", lastActive: "Just now" },
    { id: "sess_9918", user: "Alex Mercer (Head of Sales)", ip: "198.51.100.12", location: "New York, US", device: "Chrome 128 • Okta SAML MFA", status: "ACTIVE", lastActive: "14m ago" },
    { id: "sess_9915", user: "David Vance (Solutions Architect)", ip: "203.0.113.88", location: "London, UK", device: "Edge 126 • FIDO2 WebAuthn", status: "ACTIVE", lastActive: "42m ago" },
  ]);

  const handleRotateSigningKeys = () => {
    setRotatedKeys(true);
    onSignalTwin("JWKS cryptographic keypair rotated for tenant_customer_zero. New signing kid: 'jwk_2026_live_99a8'");
    setTimeout(() => setRotatedKeys(false), 3000);
  };

  const handleRevokeSession = (sessionId: string, userName: string) => {
    setActiveSessions(prev => prev.filter(s => s.id !== sessionId));
    onSignalTwin(`Session ${sessionId} (${userName}) revoked across global Cloudflare edge cache.`);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 bg-card border border-purple-500/30 rounded-2xl relative overflow-hidden shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                  `auth`
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  auth.spineworkspace.com
                </span>
                <span className="text-[10px] text-purple-400 font-mono font-semibold px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20">
                  ZERO-TRUST AUTHORITY
                </span>
              </div>
              <h2 className="text-xl font-bold text-foreground mt-1">
                One Access & Central Identity Authority
              </h2>
              <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
                The single cryptographic identity boundary for Spine Workspace. Handles WebAuthn passkeys, federated SAML/OIDC, and tenant-isolated session tokens.
              </p>
            </div>
          </div>

          <button
            onClick={handleRotateSigningKeys}
            disabled={rotatedKeys}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-2 shadow-md shadow-purple-600/20 transition-all shrink-0">
            <RefreshCw className={`h-3.5 w-3.5 ${rotatedKeys ? "animate-spin" : ""}`} />
            <span>{rotatedKeys ? "Keypair Rotated" : "Rotate JWKS Keys"}</span>
          </button>
        </div>

        {/* Auth Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-border/80">
          <div className="p-3 bg-muted/40 rounded-xl border border-border">
            <p className="text-[10px] text-muted-foreground font-mono uppercase">Enforced MFA</p>
            <p className="text-lg font-bold text-foreground">100% Zero-Bypass</p>
            <p className="text-[10px] text-emerald-400 mt-0.5">✓ WebAuthn / FIDO2</p>
          </div>
          <div className="p-3 bg-muted/40 rounded-xl border border-border">
            <p className="text-[10px] text-muted-foreground font-mono uppercase">Token Signing</p>
            <p className="text-lg font-bold text-purple-400 font-mono">RS256 / Ed25519</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Isolated Per Tenant</p>
          </div>
          <div className="p-3 bg-muted/40 rounded-xl border border-border">
            <p className="text-[10px] text-muted-foreground font-mono uppercase">Federated IdPs</p>
            <p className="text-lg font-bold text-foreground">Okta, Azure, Google</p>
            <p className="text-[10px] text-emerald-400 mt-0.5">OIDC 2.0 Synced</p>
          </div>
          <div className="p-3 bg-muted/40 rounded-xl border border-border">
            <p className="text-[10px] text-muted-foreground font-mono uppercase">Edge Verification</p>
            <p className="text-lg font-bold text-foreground">Cloudflare Workers</p>
            <p className="text-[10px] text-purple-400 mt-0.5">Latency: 4ms</p>
          </div>
        </div>
      </div>

      {/* Active Sessions & Identity Directory */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
            <Key className="h-4 w-4 text-purple-400" />
            <span>Active Tenant Identity Sessions ({activeSessions.length})</span>
          </h3>
          <span className="text-xs text-muted-foreground font-mono">
            Tenant: tenant_customer_zero
          </span>
        </div>

        <div className="space-y-2">
          {activeSessions.map((session) => (
            <div 
              key={session.id}
              className="p-4 bg-card border border-border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 mt-0.5">
                  <UserCheck className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-xs text-foreground">{session.user}</h4>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {session.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {session.device} • <span className="font-mono text-muted-foreground/80">{session.ip} ({session.location})</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[10px] text-muted-foreground font-mono">
                  {session.lastActive}
                </span>
                <button
                  onClick={() => handleRevokeSession(session.id, session.user)}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-[11px] font-medium transition-colors">
                  Revoke Token
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
