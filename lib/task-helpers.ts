import type { Task, TaskPriority, TaskStatus } from "@/lib/types/task";

export function isOverdue(task: Task): boolean {
  if (task.status === "completed") return false;
  return new Date(task.dueDate).getTime() < Date.now();
}

export function statusBadgeVariant(status: TaskStatus) {
  switch (status) {
    case "completed":
      return "success" as const;
    case "in_progress":
      return "default" as const;
    case "todo":
    default:
      return "secondary" as const;
  }
}

export function priorityBadgeVariant(priority: TaskPriority) {
  switch (priority) {
    case "high":
      return "destructive" as const;
    case "medium":
      return "accent" as const;
    case "low":
    default:
      return "outline" as const;
  }
}

export function formatDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateInput(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function initialsColor(seed: string): string {
  const palette = ["#2E3A6E", "#C98A2C", "#3F7D58", "#B5432E", "#5B6ABF", "#8B5E9A"];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
}
