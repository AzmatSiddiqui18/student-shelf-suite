import { createClient } from "@supabase/supabase-js";

// Hardcoded per project requirement — do NOT move to env.
export const SUPABASE_URL = "https://kniahmmqknftnboqener.supabase.co";
export const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtuaWFobW1xa25mdG5ib3FlbmVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczMzQ1NzksImV4cCI6MjA5MjkxMDU3OX0._-MjzR4v2L2y3zwYW3JKtcabGLktIbPkzF2O2NTehNI";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storage: typeof window !== "undefined" ? window.localStorage : undefined,
  },
});
