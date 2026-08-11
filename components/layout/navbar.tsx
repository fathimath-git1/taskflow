import Link from "next/link";
import { Plus } from "lucide-react";
import { MobileNav } from "@/components/layout/mobile-nav";
import { UserMenu } from "@/components/layout/user-menu";
import { AdminCreateTaskButton } from "@/components/layout/admin-create-task-button";

export function Navbar({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-6">
      <MobileNav />
      <h1 className="text-sm font-semibold tracking-tight sm:text-base">{title}</h1>
      <div className="ml-auto flex items-center gap-2">
        <AdminCreateTaskButton>
          <Link href="/tasks/new">
            <Plus className="size-4" />
            <span className="hidden sm:inline">New task</span>
          </Link>
        </AdminCreateTaskButton>
        <UserMenu />
      </div>
    </header>
  );
}
