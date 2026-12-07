import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://prqixxrrdmgpunulfxgb.supabase.co";

const serviceOrAnonKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "";

export const supabaseServer = createClient(supabaseUrl, serviceOrAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
