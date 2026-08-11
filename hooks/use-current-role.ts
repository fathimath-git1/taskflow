"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User as SupabaseUser } from "@supabase/supabase-js";

export type AppRole = "admin" | "user" | "unknown";

interface CurrentRoleState {
  role: AppRole;
  loading: boolean;
  authUser: SupabaseUser | null;
  appUserId: number | null;
}

export function useCurrentRole() {
  const [state, setState] = useState<CurrentRoleState>({
    role: "unknown",
    loading: true,
    authUser: null,
    appUserId: null,
  });

  useEffect(() => {
    const supabase = createClient();
    let isMounted = true;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!isMounted) return;

      if (!user) {
        setState({ role: "unknown", loading: false, authUser: null, appUserId: null });
        return;
      }

      const response = await fetch("/api/me", {
        credentials: "same-origin",
      });

      if (!isMounted) return;

      if (response.ok) {
        const json = await response.json();
        const role = json?.data?.role;
        const appUserId = json?.data?.id;
        if ((role === "admin" || role === "user") && typeof appUserId === "number") {
          setState({ role, loading: false, authUser: user, appUserId });
          return;
        }
      }

      setState({ role: "unknown", loading: false, authUser: user, appUserId: null });
    }

    load();

    return () => {
      isMounted = false;
    };
  }, []);

  return state;
}
