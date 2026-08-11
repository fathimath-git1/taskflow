import type { User } from "@/lib/types/task";

export function Assignee({ user }: { user: User | null }) {
  if (!user) {
    return <span className="text-sm text-muted-foreground">Unassigned</span>;
  }
  return (
    <div className="flex items-center gap-2">
      <span
        className="flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
        style={{ backgroundColor: user.avatarColor }}
      >
        {user.initials}
      </span>
      <span className="truncate text-sm">{user.name}</span>
    </div>
  );
}
