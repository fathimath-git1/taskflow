import { apiClient } from "@/lib/api/client";

export interface CurrentUserRoleResponse {
  data: {
    id: number;
    role: "admin" | "user";
  };
}

export const meApi = {
  getRole: () => apiClient.get<CurrentUserRoleResponse>("/me"),
};
