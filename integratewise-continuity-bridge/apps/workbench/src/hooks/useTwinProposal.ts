import { useState } from 'react';
import { BridgeApi } from '../lib/api.js';

export function useTwinProposal(api: BridgeApi) {
  const [submitting, setSubmitting] = useState(false);

  const propose = async (action: string) => {
    setSubmitting(true);
    try {
      return await api.proposeAction(action);
    } finally {
      setSubmitting(false);
    }
  };

  return { propose, submitting };
}
