"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Trash2, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useCurrentRole } from "@/hooks/use-current-role";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/tasks/status-badge";
import { PriorityBadge } from "@/components/tasks/priority-badge";
import { Assignee } from "@/components/tasks/assignee";
import { DeleteTaskDialog } from "@/components/tasks/delete-task-dialog";
import { tasksApi } from "@/lib/api/tasks";
import { ApiError } from "@/lib/api/client";
import { formatDate, isOverdue } from "@/lib/task-helpers";
import type { Task } from "@/lib/types/task";

export default function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { role, loading: roleLoading } = useCurrentRole();

  function load() {
    setLoading(true);
    setError(null);
    tasksApi
      .get(Number(id))
      .then(setTask)
      .catch((err) =>
        setError(
          err instanceof ApiError
            ? err.status === 404
              ? "This task doesn't exist or was already deleted."
              : err.message
            : "Something went wrong."
        )
      )
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <AppShell title="Task details">
      <div className="mx-auto max-w-2xl space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href="/tasks">
            <ArrowLeft className="size-4" /> Back to tasks
          </Link>
        </Button>

        {loading && (
          <Card className="p-6">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-1 h-4 w-5/6" />
            <div className="mt-6 grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          </Card>
        )}

        {!loading && error && (
          <Card className="flex flex-col items-center gap-3 p-10 text-center">
            <AlertTriangle className="size-6 text-destructive" />
            <div>
              <p className="text-sm font-medium">Unable to load this task.</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button variant="outline" size="sm" onClick={load}>
              Try again
            </Button>
          </Card>
        )}

        {!loading && !error && task && (
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={task.status} />
                  <PriorityBadge priority={task.priority} />
                  {isOverdue(task) && <span className="text-xs font-medium text-destructive">Overdue</span>}
                </div>
                <h2 className="mt-2 text-xl font-semibold tracking-tight">{task.title}</h2>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button asChild variant="outline" size="icon" aria-label="Edit task">
                  <Link href={`/tasks/${task.id}/edit`}>
                    <Pencil className="size-4" />
                  </Link>
                </Button>
                {!roleLoading && role === "admin" && (
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Delete task"
                    onClick={() => setDeleteOpen(true)}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Description
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm">
                  {task.description || "No description provided."}
                </p>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Due date
                  </p>
                  <p className="tabular-nums-mono mt-1 text-sm">{formatDate(task.dueDate)}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Assigned
                  </p>
                  <div className="mt-1">
                    <Assignee user={task.assignedUser} />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Created
                  </p>
                  <p className="tabular-nums-mono mt-1 text-sm">{formatDate(task.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Updated
                  </p>
                  <p className="tabular-nums-mono mt-1 text-sm">{formatDate(task.updatedAt)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {task && (
          <DeleteTaskDialog
            taskId={task.id}
            taskTitle={task.title}
            open={deleteOpen}
            onOpenChange={setDeleteOpen}
            onDeleted={() => router.push("/tasks")}
          />
        )}
      </div>
    </AppShell>
  );
}
