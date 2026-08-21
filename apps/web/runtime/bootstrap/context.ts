/**
 * Runtime Context
 * 
 * This file provides utilities for managing the runtime context.
 */

import type { RuntimeContext } from "./initialize";

/**
 * Runtime context key for React context or other storage.
 */
export const RUNTIME_CONTEXT_KEY = "spine-runtime-context";

/**
 * Runtime context store.
 */
let runtimeContext: RuntimeContext | null = null;

/**
 * Set the runtime context.
 */
export function setRuntimeContext(context: RuntimeContext): void {
  runtimeContext = context;
}

/**
 * Get the runtime context.
 */
export function getRuntimeContext(): RuntimeContext {
  if (!runtimeContext) {
    throw new Error("Runtime context not set. Call setRuntimeContext() first.");
  }
  return runtimeContext;
}

/**
 * Check if runtime context is set.
 */
export function hasRuntimeContext(): boolean {
  return runtimeContext !== null;
}

/**
 * Clear the runtime context.
 */
export function clearRuntimeContext(): void {
  runtimeContext = null;
}

/**
 * Runtime context provider for React.
 */
export class RuntimeContextProvider {
  private context: RuntimeContext;

  constructor(context: RuntimeContext) {
    this.context = context;
  }

  getContext(): RuntimeContext {
    return this.context;
  }

  getGateway() {
    return this.context.gateway;
  }

  getAuth() {
    return this.context.auth;
  }

  getClient() {
    return this.context.client;
  }
}

/**
 * Global runtime context provider instance.
 */
let globalProvider: RuntimeContextProvider | null = null;

/**
 * Get the global runtime context provider.
 */
export function getGlobalRuntimeContextProvider(): RuntimeContextProvider | null {
  return globalProvider;
}

/**
 * Set the global runtime context provider.
 */
export function setGlobalRuntimeContextProvider(provider: RuntimeContextProvider): void {
  globalProvider = provider;
}
