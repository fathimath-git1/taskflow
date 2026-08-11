"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { TaskForm } from "@/components/tasks/task-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { tasksApi } from "@/lib/api/tasks";
import { ApiError } from "@/lib/api/client";
import type { Task } from "@/lib/types/task";

export default function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [task, setTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    tasksApi
      .get(Number(id))
      .then((t) => active && setTask(t))
      .catch((err) => active && setError(err instanceof ApiError ? err.message : "Something went wrong."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <AppShell title="Edit task">
      {loading && (
        <Card className="mx-auto max-w-2xl space-y-4 p-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-9 w-full" />
        </Card>
      )}
      {!loading && error && (
        <Card className="mx-auto max-w-2xl p-6 text-center">
          <p className="text-sm font-medium">Unable to load this task.</p>
          <p className="mt-1 text-sm text-muted-foreground">{error}</p>
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link href="/tasks">Back to tasks</Link>
          </Button>
        </Card>
      )}
      {!loading && !error && task && <TaskForm task={task} />}
    </AppShell>
  );
}
