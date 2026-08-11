"use client";

import { useEffect, useState, useCallback } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { TaskFilters, type TaskFiltersState } from "@/components/tasks/task-filters";
import { TaskTable } from "@/components/tasks/task-table";
import {
  TaskTableSkeleton,
  TaskListEmpty,
  TaskListError,
} from "@/components/tasks/task-list-states";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { tasksApi } from "@/lib/api/tasks";
import { ApiError } from "@/lib/api/client";
import { useCurrentRole } from "@/hooks/use-current-role";
import type { Task } from "@/lib/types/task";

const PAGE_SIZE = 8;

export default function TasksPage() {
  const [filters, setFilters] = useState<TaskFiltersState>({
    search: "",
    status: "all",
    priority: "all",
    sortBy: "dueDate",
    sortDir: "asc",
  });
  const [page, setPage] = useState(1);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { loading: authLoading } = useCurrentRole();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await tasksApi.list({
        search: filters.search || undefined,
        status: filters.status,
        priority: filters.priority,
        sortBy: filters.sortBy,
        sortDir: filters.sortDir,
        page,
        pageSize: PAGE_SIZE,
      });

      setTasks(res.data);
      setTotalPages(res.meta.totalPages);
      setTotal(res.meta.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    if (!authLoading) {
      load();
    }
  }, [load, authLoading]);

  // Reset to page 1 whenever filters change.
  useEffect(() => {
    setPage(1);
  }, [filters.search, filters.status, filters.priority, filters.sortBy, filters.sortDir]);

  const isFiltered =
    !!filters.search || filters.status !== "all" || filters.priority !== "all";

  return (
    <AppShell title="Tasks">
      <div className="space-y-4">
        <Card className="p-4">
          <TaskFilters value={filters} onChange={setFilters} />
        </Card>

        <Card className="overflow-hidden p-0">
          {loading && <TaskTableSkeleton />}
          {!loading && error && <TaskListError message={error} onRetry={load} />}
          {!loading && !error && tasks.length === 0 && (
            <TaskListEmpty filtered={isFiltered} />
          )}
          {!loading && !error && tasks.length > 0 && (
            <TaskTable tasks={tasks} onChanged={load} />
          )}
        </Card>

        {!loading && !error && total > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}{" "}
              tasks
            </p>
            <Pagination className="mx-0">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-disabled={page === 1}
                    className={page === 1 ? "pointer-events-none opacity-50" : ""}
                  />
                </PaginationItem>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink isActive={page === i + 1} onClick={() => setPage(i + 1)}>
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    aria-disabled={page === totalPages}
                    className={page === totalPages ? "pointer-events-none opacity-50" : ""}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>
    </AppShell>
  );
}
