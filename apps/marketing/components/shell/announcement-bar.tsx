/**
 * Announcement Bar Component
 * 
 * This component displays important announcements at the top of the page.
 * It can be used for product updates, maintenance notifications, or promotions.
 */

"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

interface AnnouncementBarProps {
  /** The announcement message */
  message?: string;
  /** URL to link to when bar is clicked */
  href?: string;
  /** Whether the announcement is dismissible */
  dismissible?: boolean;
  /** Custom background color */
  bgColor?: string;
  /** Custom text color */
  textColor?: string;
}

export function AnnouncementBar({
  message = "Introducing Spine Workspace 2.0 - Now with AI-powered context assembly",
  href = "/changelog",
  dismissible = true,
  bgColor = "bg-[#1a1816]",
  textColor = "text-[#f5efe6]",
}: AnnouncementBarProps) {
  const [isVisible, setIsVisible] = useState(true);

  // Check if announcement has been dismissed
  useEffect(() => {
    if (dismissible) {
      const dismissed = localStorage.getItem("announcementBarDismissed");
      if (dismissed) {
        setIsVisible(false);
      }
    }
  }, [dismissible]);

  const handleDismiss = () => {
    if (dismissible) {
      setIsVisible(false);
      localStorage.setItem("announcementBarDismissed", "true");
    }
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div
      className={`${bgColor} ${textColor} text-sm py-2 px-4 text-center relative`}
      role="alert"
    >
      {href ? (
        <Link href={href} className="hover:underline">
          {message}
        </Link>
      ) : (
        <span>{message}</span>
      )}
      
      {dismissible && (
        <button
          onClick={handleDismiss}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-current hover:opacity-70 transition-opacity"
          aria-label="Dismiss announcement"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
