import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { TaskForm } from "@/components/tasks/task-form";
import { createClient, getOrCreateAppUser } from "@/lib/server/supabase";

export default async function NewTaskPage() {
  const supabase = await createClient();
  const { appUser } = await getOrCreateAppUser(supabase);

  if (!appUser || appUser.role !== "admin") {
    redirect("/tasks");
  }

  return (
    <AppShell title="New task">
      <TaskForm />
    </AppShell>
  );
}
