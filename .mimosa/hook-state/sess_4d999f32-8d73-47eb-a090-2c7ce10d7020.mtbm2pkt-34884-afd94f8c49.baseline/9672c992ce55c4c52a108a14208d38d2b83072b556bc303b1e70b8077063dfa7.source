export interface NeonAdapter {
  query<T = unknown>(sql: string, params?: unknown[]): Promise<T[]>;
  transaction<T>(fn: (client: NeonAdapter) => Promise<T>): Promise<T>;
}
