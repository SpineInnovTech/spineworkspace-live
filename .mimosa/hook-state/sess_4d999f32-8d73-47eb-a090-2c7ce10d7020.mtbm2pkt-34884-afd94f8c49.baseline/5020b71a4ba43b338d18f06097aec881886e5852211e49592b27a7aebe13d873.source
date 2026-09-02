/**
 * OAuth Buttons Component
 */

"use client";

import React from "react";
import { iwTokens, cssVars } from "../lib/design-tokens";

interface OAuthButtonsProps {
  onGoogleClick?: () => void;
  onGitHubClick?: () => void;
  onMicrosoftClick?: () => void;
  onSlackClick?: () => void;
}

export function OAuthButtons({
  onGoogleClick,
  onGitHubClick,
  onMicrosoftClick,
  onSlackClick,
}: OAuthButtonsProps) {
  const providers = [
    {
      id: "google",
      label: "Continue with Google",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
      ),
      onClick: onGoogleClick,
    },
    {
      id: "github",
      label: "Continue with GitHub",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
        </svg>
      ),
      onClick: onGitHubClick,
    },
    {
      id: "microsoft",
      label: "Continue with Microsoft",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path
            fill="#F25022"
            d="M17.31 14.43c.04-.33.06-.67.06-1 0-.33-.02-.66-.06-.98l3.76-2.72c-.3-.66-.67-1.28-1.09-1.9-.56-.78-1.18-1.5-1.87-2.14l-.11-.09-1.87 3.26c-.33.55-.61 1.05-.85 1.54-.05.1-.1.2-.15.3-.07.17-.12.35-.15.54H9.5v1.28h3.54c-.13.7-.4 1.38-.81 2.03-.53.84-1.15 1.57-1.86 2.18l-1.07.91 3.78 2.73c.67-.39 1.4-.66 2.2-.79.3-.05.6-.07.9-.07.42 0 .83.03 1.23.09.74.11 1.44.3 2.1.56.55.2 1.07.46 1.52.78l.07.05c.38.27.7.58.94.94.18.26.31.56.38.87.03.12.05.24.06.36 0 .41-.05.81-.16 1.2l-.23.74H24v-1.28h-3.81c.12-.56.2-.12.24-.18.18-.4.28-.84.28-1.3v-.92c0-.41-.03-.81-.08-1.2-.05-.35-.13-.68-.25-.98l-.2-.56h4.7v-1.31l-4.7-3.39zm-10.24 0c-.04.33-.06.66-.06 1 0 .33.02.66.06.98l-3.76 2.72c.3.66.67 1.28 1.09 1.9.56.78 1.18 1.5 1.87 2.14l.11.09 1.87-3.26c.33-.55.61-1.05.85-1.54.05-.1.1-.2.15-.3.07-.17.12-.35.15-.54H14.5v-1.28h-3.54c.13-.7.4-1.38.81-2.03.53-.84 1.15-1.57 1.86-2.18l1.07-.91-3.78-2.73c-.67.39-1.4.66-2.2.79-.3.05-.6.07-.9.07-.42 0-.83-.03-1.23-.09-.74-.11-1.44-.3-2.1-.56-.55-.2-1.07-.46-1.52-.78l-.07-.05c-.38-.27-.7-.58-.94-.94-.18-.26-.31-.56-.38-.87-.03-.12-.05-.24-.06-.36 0-.41.05-.81.16-1.2l.23-.74H0v1.28h3.81c-.12.56-.2.12-.24.18-.18.4-.28.84-.28 1.3v.92c0 .41.03.81.08 1.2.05.35.13.68.25.98l.2.56h-4.7v1.31l4.7 3.39z"
          />
          <path fill="#7FBA00" d="M17.31 9.57H9.5v1.28h7.81v-1.28z" />
          <path fill="#00A4EF" d="M12 17.31v-7.74h1.28v7.74H12z" />
          <path fill="#FFB900" d="M6.69 9.57v1.28h7.81v-1.28H6.69z" />
        </svg>
      ),
      onClick: onMicrosoftClick,
    },
    {
      id: "slack",
      label: "Continue with Slack",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.7 2.3l4.6 17.5c.2.7-.3 1.5-1.1 1.6l-3.5.8-1.1-4.2c-.6-2.1-1-4.4-1-6.6 0-3.4 1.4-6.4 3.7-8.7l1.6-.5zM6.3 2.3l-4.6 17.5c-.2.7.3 1.5 1.1 1.6l3.5.8 1.1-4.2c.6-2.1 1-4.4 1-6.6 0-3.4-1.4-6.4-3.7-8.7l-1.6-.5zM9.8 7.6c-1.4 0-2.5 1.1-2.5 2.5s1.1 2.5 2.5 2.5 2.5-1.1 2.5-2.5-1.1-2.5-2.5-2.5zm4.3 0c-1.4 0-2.5 1.1-2.5 2.5s1.1 2.5 2.5 2.5 2.5-1.1 2.5-2.5-1.1-2.5-2.5-2.5zm4.4 8.7l-1.6.5c-2.3 2.3-3.7 5.3-3.7 8.7 0 2.2.4 4.5 1 6.6l1.1 4.2 3.5-.8c.7-.1 1.3-.9 1.1-1.6l4.6-17.5c.2-.7-.3-1.5-1.1-1.6l-3.5-.8-1.1 4.2c-.6 2.1-1 4.4-1 6.6z" />
        </svg>
      ),
      onClick: onSlackClick,
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: iwTokens.spacing.sm }}>
      {providers.map((provider) => (
        <button
          key={provider.id}
          type="button"
          onClick={provider.onClick}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: iwTokens.spacing.md,
            width: "100%",
            padding: `${iwTokens.spacing.sm} ${iwTokens.spacing.md}`,
            borderRadius: iwTokens.borderRadius.md,
            border: `1px solid ${cssVars.border}`,
            background: cssVars.card,
            color: cssVars.foreground,
            fontSize: iwTokens.typography.fontSize.sm,
            fontWeight: 500,
            cursor: "pointer",
            transition: "background 150ms ease, border-color 150ms ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = cssVars.muted;
            e.currentTarget.style.borderColor = cssVars.primary;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = cssVars.card;
            e.currentTarget.style.borderColor = cssVars.border;
          }}
        >
          <span style={{ display: "flex", alignItems: "center" }}>{provider.icon}</span>
          {provider.label}
        </button>
      ))}
    </div>
  );
}
