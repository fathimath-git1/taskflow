import { Badge } from "@/components/ui/badge";
import { priorityBadgeVariant } from "@/lib/task-helpers";
import { PRIORITY_LABELS, type TaskPriority } from "@/lib/types/task";

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <Badge variant={priorityBadgeVariant(priority)}>{PRIORITY_LABELS[priority]}</Badge>;
}
