"use client";

import { useState } from "react";

interface SearchResult {
  documents?: any[];
  tasks?: any[];
  metrics?: any[];
}

export function useSearch(query: string) {
  const [data] = useState<SearchResult>({ documents: [], tasks: [], metrics: [] });
  return { data, isLoading: false };
}
