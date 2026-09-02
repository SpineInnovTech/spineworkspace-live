/**
 * User Avatar Component
 */

"use client";

import React from "react";
import { iwTokens, cssVars } from "../lib/design-tokens";
import type { User } from "../types";

interface UserAvatarProps {
  user: User | null;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showName?: boolean;
  showStatus?: boolean;
}

const SIZE_MAP = {
  xs: { size: 24, fontSize: 10, nameFontSize: 11 },
  sm: { size: 32, fontSize: 12, nameFontSize: 12 },
  md: { size: 40, fontSize: 14, nameFontSize: 14 },
  lg: { size: 56, fontSize: 18, nameFontSize: 16 },
  xl: { size: 80, fontSize: 24, nameFontSize: 18 },
};

export function UserAvatar({
  user,
  size = "md",
  showName = false,
  showStatus = false,
}: UserAvatarProps) {
  const s = SIZE_MAP[size];

  if (!user) {
    return (
      <div
        style={{
          width: s.size,
          height: s.size,
          borderRadius: "50%",
          background: cssVars.muted,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: cssVars.mutedForeground,
          fontSize: s.fontSize,
          fontWeight: 600,
        }}
      >
        ?
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: iwTokens.spacing.sm }}>
      <div
        style={{
          width: s.size,
          height: s.size,
          borderRadius: "50%",
          background: cssVars.primary,
          color: cssVars.primaryForeground,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: s.fontSize,
          fontWeight: 600,
          position: "relative",
        }}
      >
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
          />
        ) : (
          initials
        )}
        {showStatus && (
          <span
            style={{
              position: "absolute",
              bottom: 0,
              right: 0,
              width: s.size * 0.25,
              height: s.size * 0.25,
              borderRadius: "50%",
              background: "#10B981",
              border: `2px solid ${cssVars.card}`,
            }}
          />
        )}
      </div>
      {showName && (
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: s.nameFontSize,
              fontWeight: 500,
              color: cssVars.foreground,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {user.name}
          </div>
          <div
            style={{
              fontSize: s.nameFontSize - 2,
              color: cssVars.mutedForeground,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {user.email}
          </div>
        </div>
      )}
    </div>
  );
}
