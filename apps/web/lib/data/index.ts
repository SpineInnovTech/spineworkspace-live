// Work Router data provider factory - single entry point for all data access

import type { DataProvider } from './types';
import { InMemoryDataProvider } from './in-memory-provider';

// Global provider instance (singleton)
let provider: DataProvider | null = null;

/**
 * Get or initialize the data provider
 * Uses InMemoryDataProvider for now (dev/preview mode)
 * Can be extended to use Drizzle provider in production
 */
export function getDataProvider(): DataProvider {
  if (!provider) {
    const mode = process.env.DATA_PROVIDER || 'memory';

    if (mode === 'memory') {
      provider = new InMemoryDataProvider();
    } else {
      // Future: Add DrizzleDataProvider here
      provider = new InMemoryDataProvider();
    }
  }

  return provider;
}

// Export types for convenience
export type * from './types';

// Export implementations for testing/override
export { InMemoryDataProvider } from './in-memory-provider';
