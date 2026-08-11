import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { createClient, getOrCreateAppUser } from "@/lib/server/supabase";
import type { Task, TaskPriority, TaskStatus } from "@/lib/types/task";

interface Params {
  params: Promise<{ id: string }>;
}

async function requireAuth(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { authUser, appUser, error } = await getOrCreateAppUser(supabase);

  if (error) {
    return { status: 500, body: { error: "Unable to verify your session." } };
  }
  if (!authUser || !appUser) {
    return { status: 401, body: { error: "You must be signed in." } };
  }

  return { authUser, appUser };
}

// GET /api/tasks/{id}
export async function GET(_request: NextRequest, { params }: Params) {
  const supabase = await createClient();
  const auth = await requireAuth(supabase);
  if ("status" in auth) {
    return NextResponse.json(auth.body, { status: auth.status });
  }

  const { id } = await params;
  let task: Task | undefined;
  try {
    task = await db.getTask(supabase, Number(id));
  } catch {
    return NextResponse.json({ error: "Failed to load task." }, { status: 500 });
  }

  if (!task) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }

  return NextResponse.json(task);
}

// PUT /api/tasks/{id} — full replace
export async function PUT(request: NextRequest, { params }: Params) {
  const supabase = await createClient();
  const auth = await requireAuth(supabase);
  if ("status" in auth) {
    return NextResponse.json(auth.body, { status: auth.status });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);

  if (!body || typeof body.title !== "string" || body.title.trim().length === 0) {
    return NextResponse.json({ error: "A task title is required." }, { status: 400 });
  }

  let task: Task | undefined;
  try {
    task = await db.updateTask(supabase, Number(id), {
      title: body.title.trim(),
      description: typeof body.description === "string" ? body.description : "",
      status: (body.status as TaskStatus) ?? "todo",
      priority: (body.priority as TaskPriority) ?? "medium",
      dueDate: body.dueDate ?? new Date().toISOString(),
      assignedUserId:
        body.assignedUserId === null || body.assignedUserId === undefined
          ? null
          : Number(body.assignedUserId),
    });
  } catch {
    return NextResponse.json({ error: "Failed to update task." }, { status: 500 });
  }

  if (!task) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }
  return NextResponse.json(task);
}

// PATCH /api/tasks/{id} — partial update
export async function PATCH(request: NextRequest, { params }: Params) {
  const supabase = await createClient();
  const auth = await requireAuth(supabase);
  if ("status" in auth) {
    return NextResponse.json(auth.body, { status: auth.status });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  let task: Task | undefined;
  try {
    task = await db.updateTask(supabase, Number(id), {
      ...(body.title !== undefined ? { title: String(body.title).trim() } : {}),
      ...(body.description !== undefined ? { description: String(body.description) } : {}),
      ...(body.status !== undefined ? { status: body.status as TaskStatus } : {}),
      ...(body.priority !== undefined ? { priority: body.priority as TaskPriority } : {}),
      ...(body.dueDate !== undefined ? { dueDate: body.dueDate } : {}),
      ...(body.assignedUserId !== undefined
        ? { assignedUserId: body.assignedUserId === null ? null : Number(body.assignedUserId) }
        : {}),
    });
  } catch {
    return NextResponse.json({ error: "Failed to update task." }, { status: 500 });
  }

  if (!task) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }
  return NextResponse.json(task);
}

// DELETE /api/tasks/{id}
export async function DELETE(_request: NextRequest, { params }: Params) {
  const supabase = await createClient();
  const auth = await requireAuth(supabase);
  if ("status" in auth) {
    return NextResponse.json(auth.body, { status: auth.status });
  }

  const { id } = await params;
  let ok: boolean;
  try {
    ok = await db.deleteTask(supabase, Number(id));
  } catch {
    return NextResponse.json({ error: "Failed to delete task." }, { status: 500 });
  }

  if (!ok) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
