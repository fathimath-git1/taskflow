"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { tasksApi } from "@/lib/api/tasks";
import { usersApi } from "@/lib/api/users";
import { ApiError } from "@/lib/api/client";
import { formatDate } from "@/lib/task-helpers";
import { useCurrentRole } from "@/hooks/use-current-role";
import type { Task, TaskPriority, TaskStatus, User } from "@/lib/types/task";

interface FormState {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | undefined;
  assignedUserId: string;
}

interface FormErrors {
  title?: string;
  dueDate?: string;
}

function toFormState(task?: Task): FormState {
  return {
    title: task?.title ?? "",
    description: task?.description ?? "",
    status: task?.status ?? "todo",
    priority: task?.priority ?? "medium",
    dueDate: task?.dueDate ? new Date(task.dueDate) : undefined,
    assignedUserId: task?.assignedUser ? String(task.assignedUser.id) : "unassigned",
  };
}

export function TaskForm({ task }: { task?: Task }) {
  const router = useRouter();
  const isEdit = !!task;

  const [form, setForm] = useState<FormState>(() => toFormState(task));
  const [errors, setErrors] = useState<FormErrors>({});
  const [users, setUsers] = useState<User[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const { role, loading } = useCurrentRole();
  const isEditing = !!task;
  const canEditFullTask = !isEditing || role === "admin";

  useEffect(() => {
    usersApi.list().then(setUsers).catch(() => setUsers([]));
  }, []);

  function validate(): boolean {
    const next: FormErrors = {};
    if (!form.title.trim()) next.title = "Title is required.";
    if (!form.dueDate) next.dueDate = "Due date is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate!.toISOString(),
      assignedUserId: form.assignedUserId === "unassigned" ? null : Number(form.assignedUserId),
    };

    try {
      if (isEdit) {
        await tasksApi.update(task!.id, payload);
        toast.success("Task updated", { description: payload.title });
        router.push(`/tasks/${task!.id}`);
      } else {
        const created = await tasksApi.create(payload);
        toast.success("Task created", { description: payload.title });
        router.push(`/tasks/${created.id}`);
      }
      router.refresh();
    } catch (err) {
      toast.error(isEdit ? "Couldn't update the task" : "Couldn't create the task", {
        description: err instanceof ApiError ? err.message : "Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <CardTitle className="text-base">{isEdit ? "Edit task" : "Create task"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="e.g. Build dashboard"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              aria-invalid={!!errors.title}
              disabled={!canEditFullTask}
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="What needs to be done?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              disabled={!canEditFullTask}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => setForm({ ...form, status: v as TaskStatus })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todo">To do</SelectItem>
                  <SelectItem value="in_progress">In progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(v) => setForm({ ...form, priority: v as TaskPriority })}
                disabled={!canEditFullTask}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Due date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-start font-normal"
                    aria-invalid={!!errors.dueDate}
                  >
                    <CalendarIcon className="size-4" />
                    {form.dueDate ? formatDate(form.dueDate.toISOString()) : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={form.dueDate}
                    onSelect={(d) => canEditFullTask && setForm({ ...form, dueDate: d })}
                  />
                </PopoverContent>
              </Popover>
              {errors.dueDate && <p className="text-xs text-destructive">{errors.dueDate}</p>}
            </div>

            {!loading && role === "admin" && (
              <div className="space-y-1.5">
                <Label>Assigned user</Label>
                <Select
                  value={form.assignedUserId}
                  onValueChange={(v) => setForm({ ...form, assignedUserId: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {users.map((u) => (
                      <SelectItem key={u.id} value={String(u.id)}>
                        {u.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : isEdit ? "Save changes" : "Create task"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
