import { type SupabaseClient, createClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error("La configuration publique Supabase est incomplète.");
  }

  if (!browserClient) {
    browserClient = createClient(url, publishableKey);
  }

  return browserClient;
}
