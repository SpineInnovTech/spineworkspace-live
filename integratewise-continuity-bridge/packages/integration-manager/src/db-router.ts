export type DatabaseTargetType = 'd1' | 'neon' | 'supabase' | 'rds';

export class DbRouter {
  static getConnection(type: DatabaseTargetType): string {
    console.log(`[DbRouter] Fetching connection string for: ${type}`);
    if (type === 'd1') return 'LOCAL_D1';
    return process.env.DATABASE_URL || 'postgresql://localhost:5432';
  }
}
