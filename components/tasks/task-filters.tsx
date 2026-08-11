"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface TaskFiltersState {
  search: string;
  status: string;
  priority: string;
  sortBy: string;
  sortDir: "asc" | "desc";
}

export function TaskFilters({
  value,
  onChange,
}: {
  value: TaskFiltersState;
  onChange: (next: TaskFiltersState) => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search tasks..."
          className="pl-8"
          value={value.search}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
        />
      </div>

      <Select
        value={value.status}
        onValueChange={(status) => onChange({ ...value, status })}
      >
        <SelectTrigger className="sm:w-40">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          <SelectItem value="todo">To do</SelectItem>
          <SelectItem value="in_progress">In progress</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={value.priority}
        onValueChange={(priority) => onChange({ ...value, priority })}
      >
        <SelectTrigger className="sm:w-40">
          <SelectValue placeholder="Priority" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All priorities</SelectItem>
          <SelectItem value="high">High</SelectItem>
          <SelectItem value="medium">Medium</SelectItem>
          <SelectItem value="low">Low</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={`${value.sortBy}:${value.sortDir}`}
        onValueChange={(v) => {
          const [sortBy, sortDir] = v.split(":");
          onChange({ ...value, sortBy, sortDir: sortDir as "asc" | "desc" });
        }}
      >
        <SelectTrigger className="sm:w-44">
          <SelectValue placeholder="Sort" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="dueDate:asc">Due date (soonest)</SelectItem>
          <SelectItem value="dueDate:desc">Due date (latest)</SelectItem>
          <SelectItem value="title:asc">Title (A–Z)</SelectItem>
          <SelectItem value="priority:desc">Priority</SelectItem>
          <SelectItem value="createdAt:desc">Newest created</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
