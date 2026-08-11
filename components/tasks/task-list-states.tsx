import Link from "next/link";
import { AlertTriangle, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminCreateTaskButton } from "@/components/layout/admin-create-task-button";

export function TaskTableSkeleton() {
  return (
    <div className="space-y-2 p-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}

export function TaskListEmpty({ filtered }: { filtered: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-muted-foreground">
        <ClipboardList className="size-5" />
      </span>
      <div>
        <p className="text-sm font-medium">No tasks found.</p>
        <p className="text-sm text-muted-foreground">
          {filtered
            ? "Try a different search term or clear your filters."
            : "Create your first task to get started."}
        </p>
      </div>
      {!filtered && (
        <AdminCreateTaskButton>
          <Link href="/tasks/new">Create your first task</Link>
        </AdminCreateTaskButton>
      )}
    </div>
  );
}

export function TaskListError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <AlertTriangle className="size-6 text-destructive" />
      <div>
        <p className="text-sm font-medium">Unable to load tasks.</p>
        <p className="text-sm text-muted-foreground">{message || "Please try again."}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
