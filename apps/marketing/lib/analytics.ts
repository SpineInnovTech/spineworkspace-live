/**
 * Analytics utilities for marketing site.
 *
 * This file provides utilities for tracking and analytics across the marketing application.
 * It abstracts the analytics implementation to allow for easy swapping of providers.
 */

/**
 * Analytics event types.
 */
export type AnalyticsEventType =
  | "page_view"
  | "link_click"
  | "cta_click"
  | "form_submit"
  | "solution_view"
  | "solution_cta_click"
  | "pricing_view"
  | "pricing_select"
  | "demo_request"
  | "newsletter_signup"
  | "contact_form"
  | "search"
  | "scroll"
  | "video_play"
  | "download";

/**
 * Analytics event interface.
 */
export interface AnalyticsEvent {
  /** Event type */
  type: AnalyticsEventType;
  /** Event name (human-readable) */
  name?: string;
  /** Event payload */
  payload?: Record<string, unknown>;
  /** Timestamp (defaults to now) */
  timestamp?: number;
  /** Context information */
  context?: {
    hostname: string;
    path: string;
    referrer?: string;
    userAgent?: string;
    siteKind?: "firm" | "product" | "solution";
    solutionId?: string;
  };
}

/**
 * Analytics provider interface.
 */
export interface AnalyticsProvider {
  /** Provider name */
  name: string;
  /** Initialize the provider */
  init: (config: Record<string, unknown>) => void | Promise<void>;
  /** Track an event */
  track: (event: AnalyticsEvent) => void | Promise<void>;
  /** Identify a user */
  identify?: (userId: string, traits?: Record<string, unknown>) => void | Promise<void>;
  /** Page view tracking */
  pageview?: (url: string, referrer?: string) => void | Promise<void>;
  /** Flush/close the provider */
  close?: () => void | Promise<void>;
}

/**
 * Analytics configuration.
 */
export interface AnalyticsConfig {
  /** Enabled providers */
  providers: AnalyticsProvider[];
  /** Default event context */
  defaultContext: {
    hostname: string;
    path: string;
    referrer?: string;
    userAgent?: string;
  };
  /** Debug mode */
  debug: boolean;
}

/**
 * Global analytics instance.
 */
let analyticsInstance: AnalyticsManager | null = null;

/**
 * Analytics manager class.
 * Manages multiple analytics providers and routes events to all enabled providers.
 */
export class AnalyticsManager {
  private providers: AnalyticsProvider[];
  private defaultContext: AnalyticsConfig["defaultContext"];
  private debug: boolean;

  constructor(config: AnalyticsConfig) {
    this.providers = config.providers;
    this.defaultContext = config.defaultContext;
    this.debug = config.debug;
  }

  /**
   * Initialize all providers.
   */
  async init(): Promise<void> {
    for (const provider of this.providers) {
      try {
        if (provider.init) {
          await provider.init({ debug: this.debug });
        }
        if (this.debug) {
          console.log(`[Analytics] Initialized provider: ${provider.name}`);
        }
      } catch (error) {
        console.error(`[Analytics] Failed to initialize provider: ${provider.name}`, error);
      }
    }
  }

  /**
   * Track an event to all providers.
   */
  async track(event: AnalyticsEvent): Promise<void> {
    const eventWithContext = {
      ...event,
      context: { ...this.defaultContext, ...event.context },
      timestamp: event.timestamp || Date.now(),
    };

    for (const provider of this.providers) {
      try {
        await provider.track(eventWithContext);
        if (this.debug) {
          console.log(`[Analytics] Tracked event to ${provider.name}:`, eventWithContext);
        }
      } catch (error) {
        console.error(`[Analytics] Failed to track event to ${provider.name}:`, error);
      }
    }
  }

  /**
   * Track a page view.
   */
  async pageview(url: string, referrer?: string): Promise<void> {
    const event: AnalyticsEvent = {
      type: "page_view",
      name: "Page View",
      payload: { url, referrer },
    };
    await this.track(event);
  }

  /**
   * Track a link click.
   */
  async trackLinkClick(url: string, text?: string, elementId?: string): Promise<void> {
    const event: AnalyticsEvent = {
      type: "link_click",
      name: "Link Click",
      payload: { url, text, elementId },
    };
    await this.track(event);
  }

  /**
   * Track a CTA click.
   */
  async trackCtaClick(ctaName: string, url?: string, elementId?: string): Promise<void> {
    const event: AnalyticsEvent = {
      type: "cta_click",
      name: "CTA Click",
      payload: { ctaName, url, elementId },
    };
    await this.track(event);
  }

  /**
   * Track a solution view.
   */
  async trackSolutionView(solutionId: string): Promise<void> {
    const event: AnalyticsEvent = {
      type: "solution_view",
      name: "Solution View",
      payload: { solutionId },
    };
    await this.track(event);
  }

  /**
   * Track a solution CTA click.
   */
  async trackSolutionCtaClick(
    solutionId: string,
    ctaType: "workbench" | "demo" | "free"
  ): Promise<void> {
    const event: AnalyticsEvent = {
      type: "solution_cta_click",
      name: "Solution CTA Click",
      payload: { solutionId, ctaType },
    };
    await this.track(event);
  }

  /**
   * Track a form submission.
   */
  async trackFormSubmit(formName: string, formData?: Record<string, unknown>): Promise<void> {
    const event: AnalyticsEvent = {
      type: "form_submit",
      name: "Form Submit",
      payload: { formName, ...formData },
    };
    await this.track(event);
  }

  /**
   * Track a demo request.
   */
  async trackDemoRequest(email: string, company?: string): Promise<void> {
    const event: AnalyticsEvent = {
      type: "demo_request",
      name: "Demo Request",
      payload: { email, company },
    };
    await this.track(event);
  }

  /**
   * Track a newsletter signup.
   */
  async trackNewsletterSignup(email: string): Promise<void> {
    const event: AnalyticsEvent = {
      type: "newsletter_signup",
      name: "Newsletter Signup",
      payload: { email },
    };
    await this.track(event);
  }

  /**
   * Track a search.
   */
  async trackSearch(query: string, resultsCount: number): Promise<void> {
    const event: AnalyticsEvent = {
      type: "search",
      name: "Search",
      payload: { query, resultsCount },
    };
    await this.track(event);
  }

  /**
   * Close all providers.
   */
  async close(): Promise<void> {
    for (const provider of this.providers) {
      try {
        if (provider.close) {
          await provider.close();
        }
      } catch (error) {
        console.error(`[Analytics] Failed to close provider: ${provider.name}`, error);
      }
    }
  }
}

/**
 * Get the global analytics instance.
 * Creates a new instance if one doesn't exist.
 */
export function getAnalytics(): AnalyticsManager | null {
  return analyticsInstance;
}

/**
 * Initialize the global analytics instance.
 */
export function initAnalytics(config: AnalyticsConfig): AnalyticsManager {
  analyticsInstance = new AnalyticsManager(config);
  // Don't auto-init in server context
  return analyticsInstance;
}

/**
 * Track an event using the global analytics instance.
 */
export async function trackEvent(event: AnalyticsEvent): Promise<void> {
  if (analyticsInstance) {
    await analyticsInstance.track(event);
  }
}

/**
 * Track a page view using the global analytics instance.
 */
export async function trackPageview(url: string, referrer?: string): Promise<void> {
  if (analyticsInstance) {
    await analyticsInstance.pageview(url, referrer);
  }
}

/**
 * Create analytics configuration for the current request.
 */
export function createAnalyticsConfig(
  hostname: string,
  path: string,
  referrer?: string
): AnalyticsConfig {
  return {
    providers: [], // Providers will be added dynamically
    defaultContext: {
      hostname,
      path,
      referrer,
      userAgent: typeof navigator !== "undefined" ? navigator.userAgent : undefined,
    },
    debug: process.env.NODE_ENV === "development",
  };
}

/**
 * Simple console logger provider for development.
 */
export const consoleAnalyticsProvider: AnalyticsProvider = {
  name: "console",
  init: () => {
    console.log("[Analytics] Console provider initialized");
  },
  track: (event) => {
    console.log("[Analytics] Event:", {
      type: event.type,
      name: event.name,
      payload: event.payload,
      context: event.context,
    });
  },
};

/**
 * No-op provider for production when analytics is disabled.
 */
export const noopAnalyticsProvider: AnalyticsProvider = {
  name: "noop",
  init: () => {},
  track: () => {},
};
