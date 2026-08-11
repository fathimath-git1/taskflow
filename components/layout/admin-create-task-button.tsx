"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCurrentRole } from "@/hooks/use-current-role";

export function AdminCreateTaskButton({ children }: { children: React.ReactNode }) {
  const { role, loading } = useCurrentRole();

  if (loading || role !== "admin") {
    return null;
  }

  return (
    <Button asChild size="sm" variant="accent">
      {children}
    </Button>
  );
}
