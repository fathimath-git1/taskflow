"use client";

import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/products/product-card";
import {
  ProductGridSkeleton,
  ProductListEmpty,
  ProductListError,
} from "@/components/products/product-list-states";
import { productsApi } from "@/lib/api/products";
import { ApiError } from "@/lib/api/client";
import type { Product } from "@/lib/types/product";

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (searchTerm: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await productsApi.list({
        search: searchTerm || undefined,
        limit: 30,
      });
      setProducts(res.data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? "Unable to load products. Please try again."
          : "Unable to load products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce search input before hitting the API.
  useEffect(() => {
    const timeout = setTimeout(() => load(search), 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <AppShell title="Products">
      <div className="space-y-4">
        <Card className="p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-8"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </Card>

        {loading && <ProductGridSkeleton />}

        {!loading && error && (
          <Card className="p-0">
            <ProductListError message={error} onRetry={() => load(search)} />
          </Card>
        )}

        {!loading && !error && products.length === 0 && (
          <Card className="p-0">
            <ProductListEmpty filtered={!!search} />
          </Card>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
