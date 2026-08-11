import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

// Server-only Supabase client factory. Everything that calls this runs on
// the server (API route handlers, this module), so it's safe to read these
// env vars here — but this file must never be imported from a client
// component ("use client") or shipped to the browser.
//
// NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is Supabase's publishable/anon key,
// not the secret service-role key. It's safe by design (Supabase expects it
// to be readable), but the key alone grants no database access now that
// Row Level Security is enabled on `tasks` (see
// supabase/migrations/002_auth_and_rls.sql) — access is scoped per-request
// to whichever user's session cookies are attached to the request.
//
// Unlike the old module-level singleton, this client is created fresh per
// request and bound to that request's cookies, so `auth.uid()` inside RLS
// policies resolves to the signed-in user making the call. Route handlers
// call `createClient()` themselves rather than importing a shared instance.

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

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl!, supabaseKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // `setAll` was called from a context that can't mutate cookies
          // (e.g. a Server Component render rather than a Route Handler
          // or Server Action). Session refresh already happens in
          // middleware.ts on every request, so this is safe to ignore.
        }
      },
    },
  });
}

export interface AppUser {
  id: number;
  authUserId: string;
  role: "admin" | "user";
}

const AVATAR_COLORS = [
  "#2E3A6E",
  "#C98A2C",
  "#3F7D58",
  "#B5432E",
  "#5B6ABF",
  "#8B3F5F",
  "#27727D",
  "#6E4F2E",
  "#4A4E69",
  "#736F4E",
];

function getInitials(name: string, email: string | null): string {
  const trimmed = name.trim();
  if (trimmed) {
    const parts = trimmed.split(/\s+/);
    return parts
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  }
  if (email) {
    return email[0].toUpperCase();
  }
  return "U";
}

function getAvatarColor(seed: string) {
  let hash = 0;
  for (const char of seed) {
    hash = (hash * 31 + char.charCodeAt(0)) % AVATAR_COLORS.length;
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export async function getOrCreateAppUser(supabase: ReturnType<typeof createServerClient>) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { authUser: null, appUser: null, error: authError };
  }

  // First try to resolve by auth_user_id.
  let { data, error } = await supabase
    .from("users")
    .select("id, auth_user_id, role")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (error) {
    return { authUser: user, appUser: null, error };
  }

  if (data && data.auth_user_id) {
    return {
      authUser: user,
      appUser: {
        id: data.id,
        authUserId: data.auth_user_id,
        role: data.role as "admin" | "user",
      },
      error: null,
    };
  }

  // If no auth_user_id row exists, attempt to link by email for existing app users.
  if (user.email) {
    const { data: existing, error: existingError } = await supabase
      .from("users")
      .select("id, auth_user_id, role")
      .eq("email", user.email)
      .maybeSingle();

    if (existingError) {
      return { authUser: user, appUser: null, error: existingError };
    }

    if (existing) {
      if (!existing.auth_user_id) {
        const { data: updated, error: updateError } = await supabase
          .from("users")
          .update({ auth_user_id: user.id })
          .eq("id", existing.id)
          .select("id, auth_user_id, role")
          .single();

        if (updateError) {
          return { authUser: user, appUser: null, error: updateError };
        }

        return {
          authUser: user,
          appUser: {
            id: updated.id,
            authUserId: updated.auth_user_id!,
            role: updated.role as "admin" | "user",
          },
          error: null,
        };
      }
    }
  }

  // Create a new app user row for the signed-in auth user.
  const name =
    typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name
      ? user.user_metadata.full_name
      : user.email?.split("@")[0] ?? "User";
  const email = user.email ?? "";
  const initials = getInitials(name, user.email ?? null);
  const avatarColor = getAvatarColor(email || name);

  const { data: created, error: createError } = await supabase
    .from("users")
    .insert({
      name,
      email,
      avatar_color: avatarColor,
      initials,
      auth_user_id: user.id,
      role: "user",
    })
    .select("id, auth_user_id, role")
    .single();

  if (createError) {
    return { authUser: user, appUser: null, error: createError };
  }

  return {
    authUser: user,
    appUser: {
      id: created.id,
      authUserId: created.auth_user_id!,
      role: created.role as "admin" | "user",
    },
    error: null,
  };
}
