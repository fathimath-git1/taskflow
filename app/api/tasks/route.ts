import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { createClient, getOrCreateAppUser } from "@/lib/server/supabase";
import { createClient as createPublicClient } from "@supabase/supabase-js";
import type { Task, TaskPriority, TaskStatus } from "@/lib/types/task";

// GET /api/tasks?search=&status=&priority=&sortBy=&sortDir=&page=&pageSize=
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { authUser, appUser, error } = await getOrCreateAppUser(supabase);

  if (error) {
    return NextResponse.json({ error: "Unable to verify your session." }, { status: 500 });
  }

  if (!authUser || !appUser) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const params = request.nextUrl.searchParams;
  const search = params.get("search")?.trim().toLowerCase() ?? "";
  const status = params.get("status") as TaskStatus | "all" | null;
  const priority = params.get("priority") as TaskPriority | "all" | null;
  const sortBy = (params.get("sortBy") ?? "dueDate") as keyof Task;
  const sortDir = params.get("sortDir") === "asc" ? "asc" : "desc";
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(params.get("pageSize") ?? 8)));

  let tasks: Task[];
  // If the mapped app user is an admin, return all tasks. In some cases the
  // signed-in auth user may not yet be linked to an existing `users` row that
  // has `role = 'admin'` (this is a common cause of admins seeing zero tasks).
  // We prefer a server-side check using the service role key when available
  // so we can reliably determine admin status (and fetch all tasks) without
  // requiring immediate data migrations.
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  let isAdmin = appUser?.role === "admin";

  // If not already known admin, try to detect an admin `users` row by the
  // auth user's email or auth id using the service role client (bypasses RLS).
  let serviceClient: ReturnType<typeof createPublicClient> | null = null;
  if (!isAdmin && serviceKey && authUser?.email) {
    try {
      serviceClient = createPublicClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey);
      const resp = await serviceClient
        .from("users")
        .select("id, auth_user_id, role")
        .or(`auth_user_id.eq.${authUser.id},email.eq.${authUser.email}`)
        .maybeSingle();
      const candidate = resp.data as any;
      if (candidate && candidate.role === "admin") {
        isAdmin = true;
      }
    } catch (e) {
      // Fall back to request-scoped client behavior below.
    }
  }

  try {
    if (isAdmin && serviceClient) {
      // Use the service client to fetch tasks (bypass RLS) so all tasks are
      // returned for admins even if the auth <-> app user link is missing.
      tasks = await db.listTasks(serviceClient as any);
    } else {
      // Regular (RLS-respecting) fetch: returns only rows the current
      // authenticated session is allowed to see.
      tasks = await db.listTasks(supabase);
    }
  } catch {
    return NextResponse.json({ error: "Failed to load tasks." }, { status: 500 });
  }

  if (search) {
    tasks = tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(search) ||
        t.description.toLowerCase().includes(search)
    );
  }
  if (status && status !== "all") {
    tasks = tasks.filter((t) => t.status === status);
  }
  if (priority && priority !== "all") {
    tasks = tasks.filter((t) => t.priority === priority);
  }

  tasks = [...tasks].sort((a, b) => {
    const av = a[sortBy];
    const bv = b[sortBy];
    if (av == null || bv == null) return 0;
    const cmp = String(av).localeCompare(String(bv));
    return sortDir === "asc" ? cmp : -cmp;
  });

  const total = tasks.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  const pageItems = tasks.slice(start, start + pageSize);

  return NextResponse.json({
    data: pageItems,
    meta: { total, page, pageSize, totalPages },
  });
}

// POST /api/tasks
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { authUser, appUser, error } = await getOrCreateAppUser(supabase);

  if (error) {
    return NextResponse.json({ error: "Unable to verify your session." }, { status: 500 });
  }

  if (!authUser || !appUser) {
    return NextResponse.json({ error: "You must be signed in." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);

  if (!body || typeof body.title !== "string" || body.title.trim().length === 0) {
    return NextResponse.json(
      { error: "A task title is required." },
      { status: 400 }
    );
  }

  let task: Task;
  try {
    task = await db.createTask(supabase, authUser.id, {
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
    return NextResponse.json(
      { error: "Failed to create task." },
      { status: 500 }
    );
  }

  return NextResponse.json(task, { status: 201 });
}
