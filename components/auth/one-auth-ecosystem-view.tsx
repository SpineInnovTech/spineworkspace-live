"use client";

import React, { useState } from "react";
import { 
  Shield, 
  ShieldCheck,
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
  Clock, 
  Fingerprint, 
  FileCode2, 
  Server, 
  ShieldAlert, 
  Sliders, 
  ExternalLink,
  Copy,
  Check
} from "lucide-react";

export function OneAuthEcosystemView({ 
  onSignalTwin 
}: { 
  onSignalTwin: (msg: string) => void 
}) {
  const [subTab, setSubTab] = useState<"sessions" | "jwt_inspector" | "federation" | "oauth_server" | "passkeys" | "audit">("sessions");
  const [rotatedKeys, setRotatedKeys] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [activeSessions, setActiveSessions] = useState([
    {
      id: "sess_9921",
      user: "Sarah Chen",
      email: "sarah.chen@integratewise.com",
      role: "Platform Super Admin",
      ip: "192.0.2.45",
      location: "San Francisco, US (Cloudflare SFO)",
      device: "Apple MacBook Pro M3 • TouchID Passkey",
      status: "ACTIVE",
      lastActive: "Just now",
      riskScore: "Low (0.02)",
      mfaMethod: "WebAuthn / FIDO2 Level 3"
    },
    {
      id: "sess_9918",
      user: "Alex Mercer",
      email: "alex.mercer@integratewise.com",
      role: "Domain Specialist (Sales)",
      ip: "198.51.100.12",
      location: "New York, US (Cloudflare EWR)",
      device: "Chrome 128 on macOS • Okta SAML",
      status: "ACTIVE",
      lastActive: "14m ago",
      riskScore: "Low (0.05)",
      mfaMethod: "Okta Verify Push (Number Match)"
    },
    {
      id: "sess_9915",
      user: "David Vance",
      email: "david.vance@integratewise.com",
      role: "Solutions Architect",
      ip: "203.0.113.88",
      location: "London, UK (Cloudflare LHR)",
      device: "Microsoft Edge on Windows 11 • YubiKey 5C",
      status: "ACTIVE",
      lastActive: "42m ago",
      riskScore: "Low (0.01)",
      mfaMethod: "FIDO2 Hardware Key"
    }
  ]);

  const [simulatedJwt, setSimulatedJwt] = useState({
    header: {
      alg: "RS256",
      typ: "JWT",
      kid: "jwk_2026_live_99a8"
    },
    payload: {
      iss: "https://auth.spineworkspace.com",
      sub: "usr_sarah_chen_09",
      aud: ["https://api.spineworkspace.com", "https://connector.spineworkspace.com"],
      tenant_id: "tenant_customer_zero",
      roles: ["super_admin", "csm_lead", "mesh_operator"],
      permissions: [
        "spine:entities:read",
        "spine:entities:write",
        "mcp:tools:execute",
        "connectors:manage",
        "auth:sessions:revoke"
      ],
      auth_time: 1787392800,
      exp: 1787479200,
      jti: "jwt_0x99201fba"
    },
    signature: "SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
  });

  const handleRotateSigningKeys = () => {
    setRotatedKeys(true);
    onSignalTwin("JWKS cryptographic keypair rotated for tenant_customer_zero. New signing kid: 'jwk_2026_live_99a8'");
    setTimeout(() => setRotatedKeys(false), 3000);
  };

  const handleRevokeSession = (sessionId: string, userName: string) => {
    setActiveSessions(prev => prev.filter(s => s.id !== sessionId));
    onSignalTwin(`Session ${sessionId} (${userName}) terminated globally across Cloudflare edge cache.`);
  };

  const handleCopyJwt = () => {
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Ecosystem Header */}
      <div className="p-6 bg-card border border-purple-500/30 rounded-2xl relative overflow-hidden shadow-lg">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-start gap-3.5">
            <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
              <Shield className="h-7 w-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                  iw-one-auth-ecosystem
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  auth.spineworkspace.com
                </span>
                <span className="text-[10px] text-purple-400 font-mono font-semibold px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20">
                  ZERO-TRUST OIDC / OAUTH 2.1
                </span>
              </div>
              <h2 className="text-xl font-bold text-foreground mt-1">
                OneAuth Universal Identity & Access Authority
              </h2>
              <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
                The central identity boundary for IntegrateWise and Spine Workspace. Enforces WebAuthn passkeys, federated SAML/OIDC IdPs, tenant isolation, and cryptographic token authority.
              </p>
            </div>
          </div>

          <button
            onClick={handleRotateSigningKeys}
            disabled={rotatedKeys}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-2 shadow-md shadow-purple-600/20 transition-all shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${rotatedKeys ? "animate-spin" : ""}`} />
            <span>{rotatedKeys ? "Keypair Rotated" : "Rotate JWKS Keys"}</span>
          </button>
        </div>

        {/* Global Identity Telemetry */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-border/80">
          <div className="p-3 bg-muted/40 rounded-xl border border-border">
            <p className="text-[10px] text-muted-foreground font-mono uppercase">Enforced MFA</p>
            <p className="text-lg font-bold text-foreground">100% Zero-Bypass</p>
            <p className="text-[10px] text-emerald-400 mt-0.5">✓ WebAuthn / Passkeys</p>
          </div>
          <div className="p-3 bg-muted/40 rounded-xl border border-border">
            <p className="text-[10px] text-muted-foreground font-mono uppercase">Signing Protocol</p>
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
            <p className="text-lg font-bold text-foreground">Cloudflare Edge</p>
            <p className="text-[10px] text-purple-400 mt-0.5">P99 Latency: 3.8ms</p>
          </div>
        </div>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex items-center gap-2 border-b border-border pb-3 overflow-x-auto">
        {[
          { id: "sessions", label: "Active Sessions & Posture", icon: Smartphone },
          { id: "jwt_inspector", label: "JWT Token Inspector", icon: Key },
          { id: "federation", label: "Tenant IdP Federation", icon: Globe },
          { id: "oauth_server", label: "OAuth 2.1 Server", icon: FileCode2 },
          { id: "passkeys", label: "Passkeys & Hardware Keys", icon: Fingerprint },
          { id: "audit", label: "Tamper-Evident Audit Log", icon: ShieldAlert }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                isActive 
                  ? "bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-sm" 
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Subtab 1: Active Sessions */}
      {subTab === "sessions" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Active Tenant Sessions Fleet</h3>
            <button
              onClick={() => {
                setActiveSessions([]);
                onSignalTwin("GLOBAL EMERGENCY REVOKE: All tenant sessions terminated.");
              }}
              className="px-3 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold border border-red-500/20"
            >
              Revoke All Sessions
            </button>
          </div>

          <div className="space-y-3">
            {activeSessions.map(sess => (
              <div key={sess.id} className="p-4 bg-card border border-border rounded-xl flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold text-foreground">{sess.user}</p>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
                        {sess.role}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">{sess.email}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground font-mono">
                      <span>IP: {sess.ip}</span>
                      <span>•</span>
                      <span>{sess.location}</span>
                      <span>•</span>
                      <span>{sess.device}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold">
                      {sess.mfaMethod}
                    </span>
                    <p className="text-[10px] text-muted-foreground mt-1">Active {sess.lastActive}</p>
                  </div>
                  <button
                    onClick={() => handleRevokeSession(sess.id, sess.user)}
                    className="px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold"
                  >
                    Kill
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtab 2: JWT Token Inspector */}
      {subTab === "jwt_inspector" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Cryptographic JWT Token Inspector</h3>
            <button
              onClick={handleCopyJwt}
              className="px-3 py-1 rounded-lg bg-muted hover:bg-muted/80 text-foreground text-xs font-semibold flex items-center gap-1.5 border border-border"
            >
              {copiedToken ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedToken ? "Copied" : "Copy Raw JWT"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-card border border-red-500/30 rounded-xl space-y-2">
              <span className="text-[10px] font-mono font-bold text-red-400 uppercase">1. Header (Algorithm & Key ID)</span>
              <pre className="text-[11px] font-mono text-red-300 bg-red-500/5 p-3 rounded-lg overflow-x-auto">
                {JSON.stringify(simulatedJwt.header, null, 2)}
              </pre>
            </div>

            <div className="p-4 bg-card border border-purple-500/30 rounded-xl space-y-2">
              <span className="text-[10px] font-mono font-bold text-purple-400 uppercase">2. Payload (Claims & Scopes)</span>
              <pre className="text-[11px] font-mono text-purple-300 bg-purple-500/5 p-3 rounded-lg overflow-x-auto">
                {JSON.stringify(simulatedJwt.payload, null, 2)}
              </pre>
            </div>

            <div className="p-4 bg-card border border-blue-500/30 rounded-xl space-y-2">
              <span className="text-[10px] font-mono font-bold text-blue-400 uppercase">3. Cryptographic Signature</span>
              <div className="p-3 bg-blue-500/5 rounded-lg border border-blue-500/20 font-mono text-[11px] text-blue-300 break-all">
                {simulatedJwt.signature}
              </div>
              <div className="pt-2 text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Verified with JWKS Public Key</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 3: Tenant IdP Federation */}
      {subTab === "federation" && (
        <div className="p-5 bg-card border border-border rounded-2xl shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Enterprise Identity Providers (SAML 2.0 / OIDC)</h3>
            <button 
              onClick={() => onSignalTwin("Initiating Okta SAML 2.0 metadata federation sync...")}
              className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
            >
              Add IdP Connection
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-muted/40 border border-border rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-foreground">Corporate Okta</p>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">CONNECTED</span>
              </div>
              <p className="text-[11px] text-muted-foreground">SAML 2.0 • 1,240 Users Synced</p>
            </div>

            <div className="p-4 bg-muted/40 border border-border rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-foreground">Google Workspace</p>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">CONNECTED</span>
              </div>
              <p className="text-[11px] text-muted-foreground">OIDC 2.0 • Auto-provisioning Active</p>
            </div>

            <div className="p-4 bg-muted/40 border border-border rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-foreground">Microsoft Entra ID (Azure)</p>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">CONNECTED</span>
              </div>
              <p className="text-[11px] text-muted-foreground">SAML 2.0 • Conditional Access Enabled</p>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 4: OAuth 2.1 Server */}
      {subTab === "oauth_server" && (
        <div className="p-5 bg-card border border-border rounded-2xl shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-foreground">OAuth 2.1 & OpenID Connect Discovery Endpoints</h3>
          <div className="p-4 bg-muted/30 border border-border rounded-xl font-mono text-xs space-y-2 text-muted-foreground">
            <p className="text-purple-400 font-bold">Issuer: https://auth.spineworkspace.com</p>
            <p>Authorization Endpoint: https://auth.spineworkspace.com/oauth/authorize</p>
            <p>Token Endpoint: https://auth.spineworkspace.com/oauth/token (PKCE S256 required)</p>
            <p>JWKS URI: https://auth.spineworkspace.com/.well-known/jwks.json</p>
            <p>Userinfo Endpoint: https://auth.spineworkspace.com/oauth/userinfo</p>
          </div>
        </div>
      )}

      {/* Subtab 5: Passkeys */}
      {subTab === "passkeys" && (
        <div className="p-5 bg-card border border-border rounded-2xl shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">WebAuthn / FIDO2 Passkeys Registered</h3>
            <button 
              onClick={() => onSignalTwin("Triggering WebAuthn Passkey registration challenge on local device...")}
              className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Fingerprint className="h-3.5 w-3.5" />
              <span>Enroll New Passkey</span>
            </button>
          </div>

          <div className="p-4 bg-muted/30 border border-border rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl">
                <Fingerprint className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground">MacBook TouchID Passkey (Sarah Chen)</p>
                <p className="text-[10px] text-muted-foreground">AAGUID: f5f9116e-e283-4903-8d69-42b7e19f9f99 • UV: Required</p>
              </div>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
              VERIFIED & BOUND
            </span>
          </div>
        </div>
      )}

      {/* Subtab 6: Audit */}
      {subTab === "audit" && (
        <div className="p-5 bg-card border border-border rounded-2xl shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-foreground">Tamper-Evident Zero-Trust Audit Trail</h3>
          <div className="space-y-2 font-mono text-xs">
            <div className="p-3 bg-muted/40 border border-border rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>[2026-08-22 09:44:12] Token Issued: usr_sarah_chen_09 (MFA WebAuthn Verified, SFO).</span>
              </div>
              <span className="text-[10px] text-muted-foreground">hash_0xaa1992</span>
            </div>
            <div className="p-3 bg-muted/40 border border-border rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>[2026-08-22 09:30:00] JWKS Keypair Rotation executed for tenant_customer_zero.</span>
              </div>
              <span className="text-[10px] text-muted-foreground">hash_0x99ff21</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
