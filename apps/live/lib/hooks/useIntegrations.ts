import useSWR from 'swr';

interface Integration {
  id: string;
  name: string;
  status: string;
  lastSync: string | null;
  entities: string[];
}

export function useIntegrations() {
  const { data, isLoading, error, mutate } = useSWR<{
    success: boolean;
    integrations: Integration[];
  }>('/api/integrations');

  return {
    integrations: data?.integrations,
    isLoading,
    error,
    mutate,
  };
}
