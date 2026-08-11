"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usersApi } from "@/lib/api/users";
import { tasksApi } from "@/lib/api/tasks";
import { ApiError } from "@/lib/api/client";
import { useCurrentRole } from "@/hooks/use-current-role";
import type { Task, User } from "@/lib/types/task";
import { Badge } from "@/components/ui/badge";

export default function UsersPage() {
  const [users, setUsers] = useState<User[] | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { role, loading: roleLoading } = useCurrentRole();

  useEffect(() => {
    if (roleLoading) return;

    if (role !== "admin") {
      setError("You are not authorized to view this page.");
      setUsers(null);
      return;
    }

    Promise.all([usersApi.list(), tasksApi.list({ pageSize: 100 })])
      .then(([u, t]) => {
        setUsers(u);
        setTasks(t.data);
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Something went wrong."));
  }, [role, roleLoading]);

  return (
    <AppShell title="Users">
      {roleLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Card key={i} className="p-5">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="mt-3 h-4 w-24" />
              <Skeleton className="mt-2 h-3 w-32" />
            </Card>
          ))}
        </div>
      )}

      {!roleLoading && !users && !error && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Card key={i} className="p-5">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="mt-3 h-4 w-24" />
              <Skeleton className="mt-2 h-3 w-32" />
            </Card>
          ))}
        </div>
      )}

      {error && (
        <Card className="p-6 text-center">
          <p className="text-sm font-medium">Unable to load users.</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </Card>
      )}

      {users && !error && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {users.map((user) => {
            const assignedCount = tasks.filter((t) => t.assignedUser?.id === user.id).length;
            return (
              <Card key={user.id} className="p-5">
                <CardContent className="flex items-start gap-3 p-0">
                  <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                    style={{ backgroundColor: user.avatarColor }}
                  >
                    {user.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    <Badge variant="secondary" className="mt-2">
                      {assignedCount} assigned {assignedCount === 1 ? "task" : "tasks"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
