/**
 * Runtime Initialization
 * 
 * This file handles the initialization of the runtime components.
 */

import { getAppConfig } from "../../config/app";
import { initializeGateway } from "../../lib/gateway";
import { initializeAuth } from "../../lib/auth";
import { initializeClient } from "../../lib/client";

/**
 * Runtime initialization options.
 */
export interface RuntimeInitOptions {
  /** Gateway base URL */
  gatewayUrl?: string;
  /** Session configuration */
  sessionConfig?: {
    timeoutMinutes: number;
    cookieName: string;
    storagePrefix: string;
  };
  /** Debug mode */
  debug?: boolean;
}

/**
 * Runtime context.
 */
export interface RuntimeContext {
  /** Gateway client */
  gateway: ReturnType<typeof initializeGateway>;
  /** Auth client */
  auth: ReturnType<typeof initializeAuth>;
  /** API client */
  client: ReturnType<typeof initializeClient>;
  /** Initialized timestamp */
  initializedAt: number;
}

/**
 * Global runtime instance.
 */
let runtimeInstance: RuntimeContext | null = null;

/**
 * Initialize the runtime.
 */
export async function initializeRuntime(options: RuntimeInitOptions = {}): Promise<RuntimeContext> {
  const config = getAppConfig();
  const gatewayUrl = options.gatewayUrl || config.gatewayUrl;
  const debug = options.debug !== undefined ? options.debug : config.debug;

  // Initialize gateway
  const gateway = await initializeGateway({
    baseUrl: gatewayUrl,
    timeout: config.apiTimeout,
    maxRetries: config.maxRetries,
    debug,
  });

  // Initialize auth
  const auth = await initializeAuth({
    baseUrl: gatewayUrl,
    sessionConfig: options.sessionConfig || config.session,
    debug,
  });

  // Initialize client
  const client = initializeClient({
    baseUrl: gatewayUrl,
    timeout: config.apiTimeout,
    maxRetries: config.maxRetries,
    debug,
  });

  // Create runtime context
  runtimeInstance = {
    gateway,
    auth,
    client,
    initializedAt: Date.now(),
  };

  if (debug) {
    console.log("[Runtime] Initialized runtime components", {
      gatewayUrl,
      initializedAt: runtimeInstance.initializedAt,
    });
  }

  return runtimeInstance;
}

/**
 * Get the runtime context.
 */
export function getRuntime(): RuntimeContext {
  if (!runtimeInstance) {
    throw new Error("Runtime not initialized. Call initializeRuntime() first.");
  }
  return runtimeInstance;
}

/**
 * Check if runtime is initialized.
 */
export function isRuntimeInitialized(): boolean {
  return runtimeInstance !== null;
}

/**
 * Get runtime component by name.
 */
export function getRuntimeComponent<T>(name: "gateway" | "auth" | "client"): T {
  const runtime = getRuntime();
  const component = runtime[name as keyof RuntimeContext];
  if (!component) {
    throw new Error(`Runtime component '${name}' not found.`);
  }
  return component as T;
}
