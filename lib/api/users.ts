import { apiClient } from "@/lib/api/client";
import type { User } from "@/lib/types/task";

export const usersApi = {
  list: () => apiClient.get<{ data: User[] }>("/users").then((r) => r.data),
};
