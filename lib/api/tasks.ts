import { apiClient } from "@/lib/api/client";
import type {
  CreateTaskInput,
  Task,
  TaskListResponse,
  UpdateTaskInput,
} from "@/lib/types/task";

export interface TaskQuery {
  search?: string;
  status?: string;
  priority?: string;
  sortBy?: string;
  sortDir?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}

function buildQuery(query: TaskQuery = {}): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.status) params.set("status", query.status);
  if (query.priority) params.set("priority", query.priority);
  if (query.sortBy) params.set("sortBy", query.sortBy);
  if (query.sortDir) params.set("sortDir", query.sortDir);
  if (query.page) params.set("page", String(query.page));
  if (query.pageSize) params.set("pageSize", String(query.pageSize));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export const tasksApi = {
  list: (query?: TaskQuery) => apiClient.get<TaskListResponse>(`/tasks${buildQuery(query)}`),
  get: (id: number) => apiClient.get<Task>(`/tasks/${id}`),
  create: (input: CreateTaskInput) => apiClient.post<Task>("/tasks", input),
  update: (id: number, input: UpdateTaskInput) =>
    apiClient.patch<Task>(`/tasks/${id}`, input),
  patch: (id: number, input: UpdateTaskInput) =>
    apiClient.patch<Task>(`/tasks/${id}`, input),
  remove: (id: number) => apiClient.delete<{ success: boolean }>(`/tasks/${id}`),
};
