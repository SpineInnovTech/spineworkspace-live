/**
 * Connector Install Modal Component
 */

"use client";

import React, { useState, useEffect } from "react";
import { iwTokens, cssVars } from "../lib/design-tokens";
import type { ConnectorUI, ConfigField } from "../types";

interface ConnectorInstallModalProps {
  connector: ConnectorUI | null;
  onClose: () => void;
  onInstall: (config: Record<string, unknown>) => Promise<void>;
}

export function ConnectorInstallModal({
  connector,
  onClose,
  onInstall,
}: ConnectorInstallModalProps) {
  const [step, setStep] = useState<"config" | "authorize" | "complete">("config");
  const [config, setConfig] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate config fields based on connector
  const configFields: ConfigField[] = React.useMemo(() => {
    if (!connector) return [];

    // Default fields based on auth type
    if (connector.authType === "oauth") {
      return [
        {
          key: "oauth_callback_url",
          label: "OAuth Callback URL",
          type: "url",
          required: true,
          helpText: "Must match the redirect URI configured in your OAuth app",
          placeholder: "https://your-app.com/auth/callback",
        },
        {
          key: "scopes",
          label: "Scopes",
          type: "multiselect",
          required: false,
          options: [
            { value: "read", label: "Read access" },
            { value: "write", label: "Write access" },
            { value: "admin", label: "Admin access" },
          ],
          helpText: "Select the permissions this connector needs",
        },
      ];
    } else {
      return [
        {
          key: "api_key",
          label: "API Key",
          type: "password",
          required: true,
          placeholder: "sk_••••••••••••••••",
          helpText: "Your API key from the provider dashboard",
        },
        {
          key: "api_secret",
          label: "API Secret (if required)",
          type: "password",
          required: false,
          placeholder: "••••••••••••••••",
        },
        {
          key: "base_url",
          label: "Base URL",
          type: "url",
          required: false,
          placeholder: "https://api.provider.com/v1",
          helpText: "Custom API endpoint (optional)",
        },
      ];
    }
  }, [connector]);

  const handleConfigChange = (key: string, value: unknown) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const validateConfig = () => {
    for (const field of configFields) {
      if (field.required && (!config[field.key] || String(config[field.key]).trim() === "")) {
        return `${field.label} is required`;
      }
    }
    return null;
  };

  const handleNext = async () => {
    const validationError = validateConfig();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);

    if (connector?.authType === "oauth") {
      setStep("authorize");
    } else {
      await handleInstall();
    }
  };

  const handleInstall = async () => {
    setLoading(true);
    setError(null);
    try {
      await onInstall(config);
      setStep("complete");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Installation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (step === "authorize") setStep("config");
    else if (step === "complete") onClose();
  };

  if (!connector) return null;

  const renderStep = () => {
    switch (step) {
      case "config":
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.md }}>
            <p
              style={{ color: cssVars.mutedForeground, fontSize: iwTokens.typography.fontSize.sm }}
            >
              Configure your {connector.name} connection
            </p>
            {configFields.map((field) => (
              <div
                key={field.key}
                style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.xs }}
              >
                <label
                  style={{
                    fontSize: iwTokens.typography.fontSize.sm,
                    fontWeight: 500,
                    color: cssVars.foreground,
                  }}
                >
                  {field.label}{" "}
                  {field.required && <span style={{ color: cssVars.destructive }}>*</span>}
                </label>
                {field.type === "select" || field.type === "multiselect" ? (
                  <select
                    value={String(config[field.key] || "")}
                    onChange={(e) => handleConfigChange(field.key, e.target.value)}
                    multiple={field.type === "multiselect"}
                    style={{
                      padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
                      borderRadius: iwTokens.borderRadius.md,
                      border: `1px solid ${cssVars.border}`,
                      background: cssVars.inputBackground,
                      color: cssVars.foreground,
                      fontSize: iwTokens.typography.fontSize.sm,
                    }}
                  >
                    <option value="">Select...</option>
                    {field.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type === "password" ? "password" : "text"}
                    value={String(config[field.key] || "")}
                    onChange={(e) => handleConfigChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    style={{
                      padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
                      borderRadius: iwTokens.borderRadius.md,
                      border: `1px solid ${cssVars.border}`,
                      background: cssVars.inputBackground,
                      color: cssVars.foreground,
                      fontSize: iwTokens.typography.fontSize.sm,
                    }}
                  />
                )}
                {field.helpText && (
                  <span
                    style={{
                      fontSize: iwTokens.typography.fontSize.xs,
                      color: cssVars.mutedForeground,
                    }}
                  >
                    {field.helpText}
                  </span>
                )}
              </div>
            ))}
          </div>
        );

      case "authorize":
        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: iwTokens.spacing.lg,
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                background: `${cssVars.primary}15`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke={cssVars.primary}
                strokeWidth="2"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <div>
              <h3
                style={{
                  fontSize: iwTokens.typography.fontSize.xl,
                  fontWeight: 600,
                  color: cssVars.foreground,
                }}
              >
                Authorize {connector.name}
              </h3>
              <p style={{ color: cssVars.mutedForeground, marginTop: iwTokens.spacing.xs }}>
                You'll be redirected to {connector.name} to grant access
              </p>
            </div>
            <button
              onClick={handleInstall}
              disabled={loading}
              style={{
                padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.xl}`,
                borderRadius: iwTokens.borderRadius.md,
                background: cssVars.primary,
                color: cssVars.primaryForeground,
                border: "none",
                fontSize: iwTokens.typography.fontSize.base,
                fontWeight: 500,
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? "Authorizing..." : `Continue to ${connector.name}`}
            </button>
          </div>
        );

      case "complete":
        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: iwTokens.spacing.lg,
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                background: "#10B98115",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <div>
              <h3
                style={{
                  fontSize: iwTokens.typography.fontSize.xl,
                  fontWeight: 600,
                  color: cssVars.foreground,
                }}
              >
                {connector.name} Connected!
              </h3>
              <p style={{ color: cssVars.mutedForeground, marginTop: iwTokens.spacing.xs }}>
                Your connector is now installed and ready to use
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        padding: iwTokens.spacing.lg,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "500px",
          maxHeight: "90vh",
          overflow: "auto",
          background: cssVars.card,
          border: `1px solid ${cssVars.border}`,
          borderRadius: iwTokens.borderRadius.xl,
          padding: iwTokens.spacing["2xl"],
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: iwTokens.spacing.lg,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.md }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: iwTokens.borderRadius.md,
                background: `${cssVars.primary}15`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  fontSize: iwTokens.typography.fontSize.xl,
                  fontWeight: 700,
                  color: cssVars.primary,
                }}
              >
                {connector.name.charAt(0)}
              </span>
            </div>
            <div>
              <h2
                style={{
                  fontSize: iwTokens.typography.fontSize.lg,
                  fontWeight: 600,
                  color: cssVars.foreground,
                }}
              >
                Install {connector.name}
              </h2>
              <span
                style={{
                  fontSize: iwTokens.typography.fontSize.xs,
                  color: cssVars.mutedForeground,
                }}
              >
                {connector.category}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: "32px",
              height: "32px",
              borderRadius: iwTokens.borderRadius.md,
              border: "none",
              background: "transparent",
              color: cssVars.mutedForeground,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Progress Steps */}
        <div
          style={{ display: "flex", gap: iwTokens.spacing.md, marginBottom: iwTokens.spacing.lg }}
        >
          {["config", "authorize", "complete"].map((s, i) => (
            <div
              key={s}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: iwTokens.spacing.xs,
              }}
            >
              <div
                style={{
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: iwTokens.typography.fontSize.xs,
                  fontWeight: 600,
                  background:
                    ["config", "authorize", "complete"].indexOf(step) >= i
                      ? cssVars.primary
                      : cssVars.muted,
                  color:
                    ["config", "authorize", "complete"].indexOf(step) >= i
                      ? cssVars.primaryForeground
                      : cssVars.mutedForeground,
                }}
              >
                {["config", "authorize", "complete"].indexOf(step) > i ? "✓" : i + 1}
              </div>
              <span
                style={{
                  fontSize: iwTokens.typography.fontSize.xs,
                  color: cssVars.mutedForeground,
                  textAlign: "center",
                }}
              >
                {s === "config" ? "Configure" : s === "authorize" ? "Authorize" : "Done"}
              </span>
            </div>
          ))}
        </div>

        {error && (
          <div
            style={{
              padding: iwTokens.spacing.md,
              borderRadius: iwTokens.borderRadius.md,
              background: `${cssVars.destructive}15`,
              border: `1px solid ${cssVars.destructive}`,
              color: cssVars.destructive,
              marginBottom: iwTokens.spacing.md,
              fontSize: iwTokens.typography.fontSize.sm,
            }}
          >
            {error}
          </div>
        )}

        {renderStep()}

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: iwTokens.spacing.xl,
            paddingTop: iwTokens.spacing.lg,
            borderTop: `1px solid ${cssVars.border}`,
          }}
        >
          <button
            onClick={handleBack}
            disabled={step === "config" || loading}
            style={{
              padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
              borderRadius: iwTokens.borderRadius.md,
              border: `1px solid ${cssVars.border}`,
              background: "transparent",
              color: cssVars.foreground,
              fontSize: iwTokens.typography.fontSize.sm,
              fontWeight: 500,
              cursor: step === "config" || loading ? "not-allowed" : "pointer",
              opacity: step === "config" || loading ? 0.5 : 1,
            }}
          >
            {step === "complete" ? "Close" : "Back"}
          </button>
          <div style={{ display: "flex", gap: iwTokens.spacing.sm }}>
            {step === "config" && (
              <button
                onClick={handleNext}
                disabled={loading}
                style={{
                  padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
                  borderRadius: iwTokens.borderRadius.md,
                  background: cssVars.primary,
                  color: cssVars.primaryForeground,
                  border: "none",
                  fontSize: iwTokens.typography.fontSize.sm,
                  fontWeight: 500,
                  cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {connector.authType === "oauth" ? "Continue to Authorization" : "Install"}
              </button>
            )}
            {step === "authorize" && (
              <button
                onClick={handleInstall}
                disabled={loading}
                style={{
                  padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
                  borderRadius: iwTokens.borderRadius.md,
                  background: cssVars.primary,
                  color: cssVars.primaryForeground,
                  border: "none",
                  fontSize: iwTokens.typography.fontSize.sm,
                  fontWeight: 500,
                  cursor: loading ? "not-allowed" : "pointer",
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? "Completing..." : "Complete Installation"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
