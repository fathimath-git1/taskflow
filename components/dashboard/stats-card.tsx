import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

export function StatsCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  accent?: "default" | "accent" | "success" | "destructive";
}) {
  const accentClass =
    accent === "accent"
      ? "text-accent"
      : accent === "success"
      ? "text-success"
      : accent === "destructive"
      ? "text-destructive"
      : "text-primary";

  return (
    <Card className="relative overflow-hidden p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {label}
          </p>
          <p className={cn("tabular-nums-mono mt-2 text-3xl font-semibold", accentClass)}>
            {value}
          </p>
        </div>
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-md bg-secondary",
            accentClass
          )}
        >
          <Icon className="size-4.5" />
        </span>
      </div>
      <div className={cn("absolute inset-x-0 bottom-0 h-0.5 bg-current opacity-20", accentClass)} />
    </Card>
  );
}
