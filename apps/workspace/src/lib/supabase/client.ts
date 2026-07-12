export function createClient() {
  return new SupabaseClient();
}

export function createBrowserClient() {
  return createClient();
}

class SupabaseClient {
  from(table: string) {
    return new PostgrestQueryBuilder(table);
  }

  auth = {
    getUser: () => Promise.resolve({ data: { user: null }, error: null as any }),
    getSession: () => Promise.resolve({ data: { session: null }, error: null as any }),
    signInWithOAuth: (_opts: any) => Promise.resolve({ data: { url: "" }, error: null as any }),
    signInWithPassword: (_opts: any) => Promise.resolve({ data: { session: null, user: null }, error: null as any }),
    signUp: (_opts: any) => Promise.resolve({ data: { session: null, user: null }, error: null as any }),
    resetPasswordForEmail: (_email: string, _opts?: any) => Promise.resolve({ data: {}, error: null as any }),
    updateUser: (_opts: any) => Promise.resolve({ data: { user: null }, error: null as any }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } }, error: null as any }),
  };
}

class PostgrestQueryBuilder {
  private table: string;

  constructor(table: string) {
    this.table = table;
  }

  select(columns: string = "*"): PostgrestFilterBuilder {
    return new PostgrestFilterBuilder(this.table, columns);
  }

  insert(data: any): PostgrestFilterBuilder {
    return new PostgrestFilterBuilder(this.table, "*", { insert: true });
  }

  update(data: any): PostgrestFilterBuilder {
    return new PostgrestFilterBuilder(this.table, "*", { update: true });
  }

  delete(): PostgrestFilterBuilder {
    return new PostgrestFilterBuilder(this.table, "*", { delete: true });
  }

  upsert(data: any): PostgrestFilterBuilder {
    return new PostgrestFilterBuilder(this.table, "*", { upsert: true });
  }
}

class PostgrestFilterBuilder {
  private table: string;
  private columns: string;
  private operation: string | null = null;

  constructor(table: string, columns: string, opts?: any) {
    this.table = table;
    this.columns = columns;
    if (opts?.insert) this.operation = "insert";
    if (opts?.update) this.operation = "update";
    if (opts?.delete) this.operation = "delete";
    if (opts?.upsert) this.operation = "upsert";
  }

  eq(column: string, value: any): this {
    return this;
  }

  neq(column: string, value: any): this {
    return this;
  }

  not(column: string, op: string, value: any): this {
    return this;
  }

  in(column: string, values: any[]): this {
    return this;
  }

  like(column: string, pattern: string): this {
    return this;
  }

  ilike(column: string, pattern: string): this {
    return this;
  }

  or(conditions: string): this {
    return this;
  }

  order(column: string, opts?: { ascending?: boolean }): this {
    return this;
  }

  limit(count: number): this {
    return this;
  }

  single(): this {
    return this;
  }

  then<TResult1 = any, TResult2 = never>(
    onfulfilled?: ((value: any) => TResult1 | PromiseLike<TResult1>) | undefined | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null
  ): Promise<TResult1 | TResult2> {
    if (this.operation === "insert" || this.operation === "update" || this.operation === "delete" || this.operation === "upsert") {
      return Promise.resolve({ data: null, error: null }).then(onfulfilled, onrejected);
    }
    return Promise.resolve({ data: [], error: null }).then(onfulfilled, onrejected);
  }

  catch<TResult = never>(
    onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null
  ): Promise<any> {
    return Promise.resolve({ data: [], error: null }).catch(onrejected);
  }

  [Symbol.toStringTag] = "Promise";
}
