import { createBrowserClient } from "@supabase/ssr";

// Browser-only Supabase client, used exclusively for Supabase Auth (sign up,
// sign in, sign out, and watching auth state) from client components — see
// app/login, app/signup, and hooks/use-current-user.ts.
//
// This does NOT replace the REST API: task/user data still flows through
// app/api/** -> lib/server/db.ts, same as before. This client only ever
// talks to Supabase's auth endpoints, never the database tables directly.
//
// createBrowserClient stores the session in cookies (not localStorage), so
// the server (Route Handlers, middleware) can read the same session via
// lib/server/supabase.ts.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and " +
      "either NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY."
  );
}

export function createClient() {
  return createBrowserClient(supabaseUrl!, supabaseKey!);
}
