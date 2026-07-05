export function createClient() {
  const queryResult = {
    eq: (_column?: string, _value?: any) => queryResult,
    neq: (_column?: string, _value?: any) => queryResult,
    in: (_column?: string, _values?: any[]) => queryResult,
    like: (_column?: string, _pattern?: string) => queryResult,
    or: (_conditions?: string) => queryResult,
    not: (_column?: string, _op?: string, _value?: any) => queryResult,
    order: (_column?: string, _opts?: any) => queryResult,
    limit: (_count?: number) => Promise.resolve({ data: [] as any[], error: null as any }),
    single: () => Promise.resolve({ data: null, error: null as any }),
  };

  return {
    from: (_table: string) => ({
      select: (_columns?: string) => queryResult,
      insert: () => ({ select: () => Promise.resolve({ data: [], error: null as any }) }),
      update: () => queryResult,
      delete: () => queryResult,
      upsert: () => queryResult,
    }),
    auth: {
      getUser: () => Promise.resolve({ data: { user: null }, error: null as any }),
      getSession: () => Promise.resolve({ data: { session: null }, error: null as any }),
    },
  };
}

export function createServiceClient() {
  return createClient();
}

export function createServerClient() {
  return createClient();
}
