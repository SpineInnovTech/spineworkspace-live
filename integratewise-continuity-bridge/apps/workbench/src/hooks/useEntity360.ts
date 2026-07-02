import { useState, useEffect } from 'react';
import { BridgeApi } from '../lib/api.js';

export function useEntity360(api: BridgeApi, type: string, id: string) {
  const [entity, setEntity] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getEntity360(type, id)
      .then(setEntity)
      .finally(() => setLoading(false));
  }, [api, type, id]);

  return { entity, loading };
}
