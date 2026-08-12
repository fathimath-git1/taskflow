import { apiClient } from "@/lib/api/client";
import type { ProductListResponse } from "@/lib/types/product";

export interface ProductQuery {
  search?: string;
  limit?: number;
  skip?: number;
}

function buildQuery(query: ProductQuery = {}): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.limit) params.set("limit", String(query.limit));
  if (query.skip) params.set("skip", String(query.skip));
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export const productsApi = {
  list: (query?: ProductQuery) =>
    apiClient.get<ProductListResponse>(`/products${buildQuery(query)}`),
};
