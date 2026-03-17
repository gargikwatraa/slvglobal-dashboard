import { createClient } from "@supabase/supabase-js";

let client = null;

function getClient() {
  if (!client) {
    client = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY,
    );
  }
  return client;
}

export function db() {
  return getClient();
}
