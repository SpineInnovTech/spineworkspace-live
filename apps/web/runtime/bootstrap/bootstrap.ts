/**
 * Application Bootstrap
 * 
 * This file handles the bootstrap sequence for the Spine Workspace application.
 */

import { getAppConfig, type AppConfig } from "../../config/app";
import { getFeaturesForContext } from "../../config/features";
import { initializeGateway } from "../../lib/gateway";
import { initializeAuth } from "../../lib/auth";
import { initializeTelemetry } from "../../lib/telemetry";

/**
 * Bootstrap options.
 */
export interface BootstrapOptions {
  /** Custom application configuration */
  config?: Partial<AppConfig>;
  /** Custom feature overrides */
  featureOverrides?: Record<string, boolean>;
  /** Initial context */
  initialContext?: {
    userId?: string;
    workspaceId?: string;
    sessionId?: string;
  };
  /** Callback for initialization progress */
  onProgress?: (step: string, progress: number) => void;
  /** Whether to initialize telemetry */
  initializeTelemetry?: boolean;
}

/**
 * Bootstrap result.
 */
export interface BootstrapResult {
  /** Application configuration */
  config: AppConfig;
  /** Enabled features */
  features: Record<string, boolean>;
  /** Initialization timestamp */
  initializedAt: number;
  /** Bootstrap duration in milliseconds */
  bootstrapDuration: number;
  /** Any errors during bootstrap */
  errors: string[];
}

/**
 * Application state during bootstrap.
 */
interface BootstrapState {
  config: AppConfig;
  features: Record<string, boolean>;
  initializedAt: number;
  errors: string[];
  completedSteps: string[];
}

/**
 * Bootstrap the application.
 */
export async function bootstrapApplication(
  options: BootstrapOptions = {}
): Promise<BootstrapResult> {
  const startTime = Date.now();
  const state: BootstrapState = {
    config: getAppConfig(),
    features: {},
    initializedAt: 0,
    errors: [],
    completedSteps: [],
  };

  // Apply custom configuration
  if (options.config) {
    state.config = {
      ...state.config,
      ...options.config,
    };
  }

  // Report progress
  const reportProgress = (step: string) => {
    state.completedSteps.push(step);
    const progress = (state.completedSteps.length / 6) * 100;
    options.onProgress?.(step, Math.round(progress));
  };

  try {
    // Step 1: Initialize configuration
    reportProgress("config");

    // Step 2: Resolve features for context
    const context = options.initialContext || {};
    state.features = getFeaturesForContext({
      userId: context.userId,
      workspaceId: context.workspaceId,
      rolloutOverrides: options.featureOverrides,
    });
    reportProgress("features");

    // Step 3: Initialize gateway
    await initializeGateway({
      baseUrl: state.config.gatewayUrl,
      timeout: state.config.apiTimeout,
      maxRetries: state.config.maxRetries,
      debug: state.config.debug,
    });
    reportProgress("gateway");

    // Step 4: Initialize auth
    await initializeAuth({
      baseUrl: state.config.gatewayUrl,
      sessionConfig: state.config.session,
      debug: state.config.debug,
    });
    reportProgress("auth");

    // Step 5: Initialize telemetry (if enabled)
    if (options.initializeTelemetry !== false && state.config.telemetry.enabled) {
      await initializeTelemetry({
        endpoint: state.config.telemetry.endpoint,
        sampleRate: state.config.telemetry.sampleRate,
        debug: state.config.debug,
      });
    }
    reportProgress("telemetry");

    // Step 6: Finalize
    state.initializedAt = Date.now();
    reportProgress("finalize");

    return {
      config: state.config,
      features: state.features,
      initializedAt: state.initializedAt,
      bootstrapDuration: state.initializedAt - startTime,
      errors: state.errors,
    };
  } catch (error) {
    state.errors.push(error instanceof Error ? error.message : "Unknown error during bootstrap");
    return {
      config: state.config,
      features: state.features,
      initializedAt: Date.now(),
      bootstrapDuration: Date.now() - startTime,
      errors: state.errors,
    };
  }
}
