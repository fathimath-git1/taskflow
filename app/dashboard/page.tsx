"use client";

import { useEffect, useState } from "react";
import { ListChecks, Clock, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { StatsCard } from "@/components/dashboard/stats-card";
import { RecentTasks } from "@/components/dashboard/recent-tasks";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";
import { tasksApi } from "@/lib/api/tasks";
import { ApiError } from "@/lib/api/client";
import type { Task, TaskStats } from "@/lib/types/task";
import { isOverdue } from "@/lib/task-helpers";
import { Button } from "@/components/ui/button";

function computeStats(tasks: Task[]): TaskStats {
  return {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === "todo").length,
    inProgress: tasks.filter((t) => t.status === "in_progress").length,
    completed: tasks.filter((t) => t.status === "completed").length,
    overdue: tasks.filter(isOverdue).length,
  };
}

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await tasksApi.list({ pageSize: 100, sortBy: "dueDate", sortDir: "asc" });
      setTasks(res.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load the dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <AppShell title="Dashboard">
      {loading && <DashboardSkeleton />}

      {!loading && error && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
          <AlertTriangle className="size-6 text-destructive" />
          <div>
            <p className="text-sm font-medium">Unable to load the dashboard.</p>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
          <Button variant="outline" size="sm" onClick={load}>
            Try again
          </Button>
        </div>
      )}

      {!loading && !error && tasks && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatsCard label="Total tasks" value={tasks.length} icon={ListChecks} />
            <StatsCard
              label="Pending"
              value={computeStats(tasks).pending}
              icon={Clock}
            />
            <StatsCard
              label="In progress"
              value={computeStats(tasks).inProgress}
              icon={Loader2}
              accent="accent"
            />
            <StatsCard
              label="Completed"
              value={computeStats(tasks).completed}
              icon={CheckCircle2}
              accent="success"
            />
            <StatsCard
              label="Overdue"
              value={computeStats(tasks).overdue}
              icon={AlertTriangle}
              accent="destructive"
            />
          </div>

          <RecentTasks tasks={tasks.slice(0, 6)} />
        </div>
      )}
    </AppShell>
  );
}
