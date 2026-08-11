"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { navItems } from "@/components/layout/nav-items";
import { ClipboardList } from "lucide-react";
import { useCurrentRole } from "@/hooks/use-current-role";

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { role, loading } = useCurrentRole();

  const items = navItems.filter((item) => {
    if (item.adminOnly && role !== "admin") return false;
    return true;
  });

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-14 items-center gap-2 border-b border-sidebar-border px-5">
        <span className="flex size-7 items-center justify-center rounded-md bg-sidebar-accent text-[#241804]">
          <ClipboardList className="size-4" />
        </span>
        <span className="text-sm font-semibold tracking-tight text-white">TaskFlow</span>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-4">
        {loading ? (
          <div className="space-y-2 p-3 text-xs text-sidebar-muted">Loading...</div>
        ) : (
          items.map((item) => {
            const active =
              pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "group flex items-center gap-3 rounded-md border-l-2 border-transparent px-3 py-2 text-sm transition-colors",
                  active
                    ? "border-sidebar-accent bg-sidebar-active text-white"
                    : "text-sidebar-muted hover:bg-sidebar-active/60 hover:text-white"
                )}
              >
                <Icon className="size-4 shrink-0" />
                {item.label}
              </Link>
            );
          })
        )}
      </nav>

      <div className="border-t border-sidebar-border p-4">
        <p className="text-[11px] leading-relaxed text-sidebar-muted">
          TaskFlow v1.0 — a demo REST-backed task manager.
        </p>
      </div>
    </div>
  );
}
