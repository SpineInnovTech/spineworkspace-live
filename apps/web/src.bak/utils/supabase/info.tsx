/**
 * Supabase Configuration
 *
 * Reads from env vars (sourced from Doppler / Pages at build time).
 *
 * Supported keys:
 *  - VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
 *  - NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY
 */

const envUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ||
  "";
const envKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
  "";

// Extract project ID from URL (https://<projectId>.supabase.co)
function extractProjectId(url: string): string {
  const match = url.match(/https:\/\/([^.]+)\.supabase\.co/);
  return match ? match[1] : "";
}

if (!envUrl || !envKey) {
  console.warn(
    "[Supabase] Missing public Supabase env vars. Set either VITE_* or NEXT_PUBLIC_* values. " +
    "Run with Doppler: doppler run --config dev_web-unified -- pnpm dev"
  );
}

export const projectId = extractProjectId(envUrl);
export const publicAnonKey = envKey;
