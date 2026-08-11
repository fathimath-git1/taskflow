import Link from "next/link";
import type { Task } from "@/lib/types/task";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/tasks/status-badge";
import { PriorityBadge } from "@/components/tasks/priority-badge";
import { Assignee } from "@/components/tasks/assignee";
import { formatDate, isOverdue } from "@/lib/task-helpers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";

export function RecentTasks({ tasks }: { tasks: Task[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 p-5">
        <CardTitle className="text-sm font-semibold">Recent tasks</CardTitle>
        <Button asChild variant="ghost" size="sm">
          <Link href="/tasks">
            View all
            <ArrowUpRight className="size-3.5" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {tasks.length === 0 ? (
          <p className="px-5 pb-5 text-sm text-muted-foreground">
            No tasks yet — create your first task to see it here.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="hidden md:table-cell">Priority</TableHead>
                <TableHead className="hidden lg:table-cell">Assigned</TableHead>
                <TableHead className="text-right">Due</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell className="max-w-[220px]">
                    <Link
                      href={`/tasks/${task.id}`}
                      className="line-clamp-1 font-medium hover:underline"
                    >
                      {task.title}
                    </Link>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <StatusBadge status={task.status} />
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <PriorityBadge priority={task.priority} />
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <Assignee user={task.assignedUser} />
                  </TableCell>
                  <TableCell
                    className={`tabular-nums-mono text-right text-xs ${
                      isOverdue(task) ? "font-medium text-destructive" : "text-muted-foreground"
                    }`}
                  >
                    {formatDate(task.dueDate)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
