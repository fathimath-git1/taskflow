import { Badge } from "@/components/ui/badge";
import { statusBadgeVariant } from "@/lib/task-helpers";
import { STATUS_LABELS, type TaskStatus } from "@/lib/types/task";

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <Badge variant={statusBadgeVariant(status)}>{STATUS_LABELS[status]}</Badge>;
}
