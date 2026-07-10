import useSWR from 'swr';

interface Capability {
  id: string;
  name: string;
  description: string;
  domain: string;
  icon: string;
}

export function useCapabilities() {
  const { data, isLoading, error, mutate } = useSWR<{
    success: boolean;
    capabilities: Capability[];
  }>('/api/capabilities/discover');

  return {
    capabilities: data?.capabilities,
    isLoading,
    error,
    mutate,
  };
}
