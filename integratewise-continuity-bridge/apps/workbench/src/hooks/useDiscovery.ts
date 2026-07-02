import { useState, useEffect } from 'react';
import { BridgeApi } from '../lib/api.js';

export function useDiscovery(api: BridgeApi) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDiscovery()
      .then(setData)
      .finally(() => setLoading(false));
  }, [api]);

  return { data, loading };
}
