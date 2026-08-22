"use client";

import { useState, useEffect, useCallback } from "react";

export interface MarketplaceListing {
  id: string;
  name: string;
  summary: string;
  lane: "plugin" | "mcp" | "connector";
  category: string;
  installed: boolean;
  installs: number;
  tools?: number;
  logoUrl?: string;
}

interface MarketplaceResponse {
  listings: MarketplaceListing[];
  total: number;
  categories: string[];
}

interface UseMarketplaceResult {
  listings: MarketplaceListing[];
  isLoading: boolean;
  error: Error | null;
  total: number;
  categories: string[];
  plugins: MarketplaceListing[];
  mcpListings: MarketplaceListing[];
  refetch: () => Promise<void>;
}

/**
 * Hook to fetch real marketplace listings from Gateway API
 * Falls back to static data if Gateway is unavailable
 */
export function useMarketplace(staticListings: MarketplaceListing[] = []): UseMarketplaceResult {
  const [listings, setListings] = useState<MarketplaceListing[]>(staticListings);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [total, setTotal] = useState(staticListings.length);
  const [categories, setCategories] = useState<string[]>([]);

  const fetchMarketplace = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch("/api/v1/marketplace", {
        headers: {
          Accept: "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        // Fall back to static data
        console.warn(
          `[useMarketplace] Gateway returned ${response.status}, falling back to static data`
        );
        setListings(staticListings);
        setTotal(staticListings.length);
        return;
      }

      const data: MarketplaceResponse = await response.json();
      setListings(data.listings);
      setTotal(data.total);
      setCategories(data.categories);
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Failed to fetch marketplace");
      setError(error);
      console.error("[useMarketplace] Error:", error);

      // Fall back to static data
      setListings(staticListings);
      setTotal(staticListings.length);
    } finally {
      setIsLoading(false);
    }
  }, [staticListings]);

  useEffect(() => {
    fetchMarketplace();
  }, [fetchMarketplace]);

  // Filter for convenience
  const plugins = listings.filter((l) => l.lane === "plugin");
  const mcpListings = listings.filter((l) => l.lane === "mcp");

  return {
    listings,
    isLoading,
    error,
    total,
    categories,
    plugins,
    mcpListings,
    refetch: fetchMarketplace,
  };
}
