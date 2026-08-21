/**
 * Runtime Teardown
 * 
 * This file handles the cleanup and teardown of the runtime components.
 */

import { getRuntime, runtimeInstance } from "./initialize";
import { clearRuntimeContext } from "./context";

/**
 * Teardown options.
 */
export interface TeardownOptions {
  /** Whether to force teardown even if there are pending operations */
  force?: boolean;
  /** Timeout for graceful teardown in milliseconds */
  timeout?: number;
}

/**
 * Teardown result.
 */
export interface TeardownResult {
  /** Whether teardown was successful */
  success: boolean;
  /** Any errors during teardown */
  errors: string[];
  /** Teardown duration in milliseconds */
  duration: number;
}

/**
 * Teardown the runtime.
 */
export async function teardownRuntime(options: TeardownOptions = {}): Promise<TeardownResult> {
  const startTime = Date.now();
  const errors: string[] = [];

  try {
    // Get current runtime
    const runtime = runtimeInstance;
    
    if (!runtime) {
      return {
        success: true,
        errors: ["Runtime not initialized"],
        duration: Date.now() - startTime,
      };
    }

    // Clear runtime context
    clearRuntimeContext();

    // Teardown gateway
    if (runtime.gateway && typeof runtime.gateway.teardown === "function") {
      try {
        await runtime.gateway.teardown();
      } catch (error) {
        errors.push(`Gateway teardown failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }

    // Teardown auth
    if (runtime.auth && typeof runtime.auth.teardown === "function") {
      try {
        await runtime.auth.teardown();
      } catch (error) {
        errors.push(`Auth teardown failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }

    // Teardown client
    if (runtime.client && typeof runtime.client.teardown === "function") {
      try {
        await runtime.client.teardown();
      } catch (error) {
        errors.push(`Client teardown failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }

    // Clear global runtime instance
    // @ts-expect-error - We're clearing the internal reference
    runtimeInstance = null;

    return {
      success: errors.length === 0,
      errors,
      duration: Date.now() - startTime,
    };
  } catch (error) {
    errors.push(error instanceof Error ? error.message : "Unknown error during teardown");
    return {
      success: false,
      errors,
      duration: Date.now() - startTime,
    };
  }
}

/**
 * Force teardown without waiting for graceful shutdown.
 */
export function forceTeardown(): void {
  // @ts-expect-error - We're clearing the internal reference
  runtimeInstance = null;
  clearRuntimeContext();
}
