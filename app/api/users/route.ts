import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { createClient, getOrCreateAppUser } from "@/lib/server/supabase";

// GET /api/users
export async function GET() {
  const supabase = await createClient();
  const { authUser, appUser, error } = await getOrCreateAppUser(supabase);

  if (error) {
    return NextResponse.json({ error: "Unable to verify your session." }, { status: 500 });
  }

  if (!authUser || !appUser) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  if (appUser.role !== "admin") {
    return NextResponse.json({ error: "You are not authorized to access this resource." }, { status: 403 });
  }

  try {
    const users = await db.listUsers(supabase);
    return NextResponse.json({ data: users });
  } catch {
    return NextResponse.json(
      { error: "Failed to load users." },
      { status: 500 }
    );
  }
}
