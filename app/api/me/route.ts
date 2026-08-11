import { NextResponse } from "next/server";
import { createClient, getOrCreateAppUser } from "@/lib/server/supabase";

export async function GET() {
  const supabase = await createClient();
  const { authUser, appUser, error } = await getOrCreateAppUser(supabase);

  if (error) {
    return NextResponse.json({ error: "Unable to verify your session." }, { status: 500 });
  }

  if (!authUser || !appUser) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  if (appUser.role !== "admin" && appUser.role !== "user") {
    return NextResponse.json({ error: "Invalid user role." }, { status: 500 });
  }

  return NextResponse.json({
    data: {
      id: appUser.id,
      role: appUser.role,
    },
  });
}
