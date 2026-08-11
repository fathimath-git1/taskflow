"use client";

import { useState } from "react";
import Link from "next/link";
import { MoreHorizontal, Eye, Pencil, Trash2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/tasks/status-badge";
import { PriorityBadge } from "@/components/tasks/priority-badge";
import { Assignee } from "@/components/tasks/assignee";
import { DeleteTaskDialog } from "@/components/tasks/delete-task-dialog";
import { formatDate, isOverdue } from "@/lib/task-helpers";
import type { Task } from "@/lib/types/task";
import { cn } from "@/lib/utils";
import { useCurrentRole } from "@/hooks/use-current-role";

export function TaskTable({
  tasks,
  onChanged,
}: {
  tasks: Task[];
  onChanged: () => void;
}) {
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const { role, loading } = useCurrentRole();

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Task</TableHead>
            <TableHead className="hidden md:table-cell">Status</TableHead>
            <TableHead className="hidden md:table-cell">Priority</TableHead>
            <TableHead className="hidden lg:table-cell">Assigned</TableHead>
            <TableHead className="hidden sm:table-cell">Due date</TableHead>
            <TableHead className="hidden xl:table-cell">Created</TableHead>
            <TableHead className="w-10 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.map((task) => {
            const overdue = isOverdue(task);
            return (
              <TableRow key={task.id}>
                <TableCell className="max-w-[260px]">
                  <Link href={`/tasks/${task.id}`} className="font-medium hover:underline">
                    {task.title}
                  </Link>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                    {task.description || "No description"}
                  </p>
                  <div className="mt-1.5 flex gap-1.5 md:hidden">
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <StatusBadge status={task.status} />
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <PriorityBadge priority={task.priority} />
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  <Assignee user={task.assignedUser} />
                </TableCell>
                <TableCell
                  className={cn(
                    "tabular-nums-mono hidden text-xs sm:table-cell",
                    overdue ? "font-medium text-destructive" : "text-muted-foreground"
                  )}
                >
                  {formatDate(task.dueDate)}
                  {overdue && <span className="ml-1">· overdue</span>}
                </TableCell>
                <TableCell className="tabular-nums-mono hidden text-xs text-muted-foreground xl:table-cell">
                  {formatDate(task.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label="Task actions">
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/tasks/${task.id}`}>
                          <Eye className="size-4" /> View
                        </Link>
                      </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                        <Link href={`/tasks/${task.id}/edit`}>
                          <Pencil className="size-4" /> Edit
                        </Link>
                      </DropdownMenuItem>
                      {!loading && role === "admin" && (
                        <DropdownMenuItem
                          variant="destructive"
                          onClick={() => setDeleteTarget(task)}
                        >
                          <Trash2 className="size-4" /> Delete
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {deleteTarget && (
        <DeleteTaskDialog
          taskId={deleteTarget.id}
          taskTitle={deleteTarget.title}
          open={!!deleteTarget}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
          onDeleted={onChanged}
        />
      )}
    </>
  );
}
