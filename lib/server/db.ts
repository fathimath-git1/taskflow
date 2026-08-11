import type { SupabaseClient } from "@supabase/supabase-js";
import type { Task, TaskPriority, TaskStatus, User } from "@/lib/types/task";

// Database layer backed by Supabase PostgreSQL. This module keeps the same
// public shape (`db.listTasks`, `db.getTask`, `db.createTask`, ...) that the
// previous in-memory implementation exposed, so the API route handlers in
// app/api/** only needed `await` added in front of these calls — nothing
// about the REST layer or the frontend had to change.
//
// Every function takes the caller's request-scoped Supabase client (created
// per-request in app/api/** via lib/server/supabase.ts) instead of a shared
// singleton. That client carries the signed-in user's session, so Row Level
// Security policies on `tasks` (auth.uid() = user_id — see
// supabase/migrations/002_auth_and_rls.sql) scope every query to that
// user's own rows automatically. `createTask` additionally takes the
// caller's user id to stamp new rows with the correct owner.
//
// The `users`/`tasks` tables in Supabase use snake_case columns
// (due_date, assigned_user_id, avatar_color, created_at, updated_at); all
// mapping between that and the app's camelCase Task/User types happens in
// this file only, so nothing outside lib/server/** needs to know about it.
//
// Note: `users` here is TaskFlow's own team-directory table (used for the
// "assigned user" dropdown on a task) — it has nothing to do with Supabase
// Auth accounts. A task's *owner* (who it belongs to, enforced by RLS) is
// tracked separately via `tasks.user_id`, which references auth.users.

interface UserRow {
  id: number;
  auth_user_id?: string | null;
  role?: string | null;
  name: string;
  email: string;
  avatar_color: string;
  initials: string;
  created_at?: string;
}

interface TaskRow {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string;
  assigned_user_id: number | null;
  created_at: string;
  updated_at: string;
  // Embedded via the `tasks.assigned_user_id -> users.id` foreign key.
  // Supabase returns a single object (not an array) for this shape because
  // assigned_user_id references a primary key, i.e. a to-one relationship.
  assigned_user: UserRow | null;
}

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatarColor: row.avatar_color,
    initials: row.initials,
  };
}

function mapTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date,
    assignedUser: row.assigned_user ? mapUser(row.assigned_user) : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Explicit FK hint (`!tasks_assigned_user_id_fkey`) so Supabase embeds the
// assigned user as a single object under `assigned_user`. The constraint
// name matches Postgres's default naming from
// supabase/migrations/001_initial_schema.sql (<table>_<column>_fkey).
const TASK_SELECT = `
  id, title, description, status, priority, due_date, assigned_user_id, created_at, updated_at,
  assigned_user:users!tasks_assigned_user_id_fkey ( id, name, email, avatar_color, initials )
`;

function dbError(action: string, message: string): Error {
  return new Error(`Database error while ${action}: ${message}`);
}

export const db = {
  async listUsers(supabase: SupabaseClient): Promise<User[]> {
    const { data, error } = await supabase
      .from("users")
      .select("id, name, email, avatar_color, initials, created_at")
      .order("id", { ascending: true });
    if (error) throw dbError("listing users", error.message);
    return (data as UserRow[]).map(mapUser);
  },

  async getUser(supabase: SupabaseClient, id: number): Promise<User | undefined> {
    const { data, error } = await supabase
      .from("users")
      .select("id, name, email, avatar_color, initials, created_at")
      .eq("id", id)
      .maybeSingle();
    if (error) throw dbError("fetching user", error.message);
    return data ? mapUser(data as UserRow) : undefined;
  },

  async getAppUserByAuthId(
    supabase: SupabaseClient,
    authUserId: string
  ): Promise<{ id: number; authUserId: string; role: "admin" | "user" } | null> {
    const { data, error } = await supabase
      .from("users")
      .select("id, auth_user_id, role")
      .eq("auth_user_id", authUserId)
      .maybeSingle();
    if (error) throw dbError("fetching app user", error.message);
    if (!data || !data.auth_user_id || !data.role) return null;
    return {
      id: data.id,
      authUserId: data.auth_user_id,
      role: data.role as "admin" | "user",
    };
  },

  async listTasks(supabase: SupabaseClient): Promise<Task[]> {
    const { data, error } = await supabase
      .from("tasks")
      .select(TASK_SELECT)
      .order("id", { ascending: true });
    if (error) throw dbError("listing tasks", error.message);
    return (data as unknown as TaskRow[]).map(mapTask);
  },

  // RLS restricts this to the caller's own task; a task owned by someone
  // else simply won't be returned (same "not found" behavior as a missing id).
  async getTask(supabase: SupabaseClient, id: number): Promise<Task | undefined> {
    const { data, error } = await supabase
      .from("tasks")
      .select(TASK_SELECT)
      .eq("id", id)
      .maybeSingle();
    if (error) throw dbError("fetching task", error.message);
    return data ? mapTask(data as unknown as TaskRow) : undefined;
  },

  async createTask(
    supabase: SupabaseClient,
    userId: string,
    input: {
      title: string;
      description: string;
      status: Task["status"];
      priority: Task["priority"];
      dueDate: string;
      assignedUserId: number | null;
    }
  ): Promise<Task> {
    const { data, error } = await supabase
      .from("tasks")
      .insert({
        title: input.title,
        description: input.description,
        status: input.status,
        priority: input.priority,
        due_date: input.dueDate,
        assigned_user_id: input.assignedUserId,
        user_id: userId,
      })
      .select(TASK_SELECT)
      .single();
    if (error) throw dbError("creating task", error.message);
    return mapTask(data as unknown as TaskRow);
  },

  // RLS restricts this to the caller's own task; updating someone else's
  // task matches zero rows and resolves to `undefined` ("not found").
  async updateTask(
    supabase: SupabaseClient,
    id: number,
    input: Partial<{
      title: string;
      description: string;
      status: Task["status"];
      priority: Task["priority"];
      dueDate: string;
      assignedUserId: number | null;
    }>
  ): Promise<Task | undefined> {
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.title !== undefined) patch.title = input.title;
    if (input.description !== undefined) patch.description = input.description;
    if (input.status !== undefined) patch.status = input.status;
    if (input.priority !== undefined) patch.priority = input.priority;
    if (input.dueDate !== undefined) patch.due_date = input.dueDate;
    if (input.assignedUserId !== undefined) patch.assigned_user_id = input.assignedUserId;

    const { data, error } = await supabase
      .from("tasks")
      .update(patch)
      .eq("id", id)
      .select(TASK_SELECT)
      .maybeSingle();
    if (error) throw dbError("updating task", error.message);
    return data ? mapTask(data as unknown as TaskRow) : undefined;
  },

  // RLS restricts this to the caller's own task; deleting someone else's
  // task matches zero rows and resolves to `false` ("not found").
  async deleteTask(supabase: SupabaseClient, id: number): Promise<boolean> {
    const { data, error } = await supabase.from("tasks").delete().eq("id", id).select("id");
    if (error) throw dbError("deleting task", error.message);
    return (data?.length ?? 0) > 0;
  },
};
