"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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

const PAGE_SIZE = 30;

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [skip, setSkip] = useState(0);
  const [total, setTotal] = useState(0);

  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const requestIdRef = useRef(0);

  const load = useCallback(
    async (searchTerm: string, nextSkip: number, append: boolean) => {
      const requestId = ++requestIdRef.current;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }

      try {
        const res = await productsApi.list({
          search: searchTerm || undefined,
          limit: PAGE_SIZE,
          skip: nextSkip,
        });

        // Ignore an old request if a newer search has already started.
        if (requestId !== requestIdRef.current) {
          return;
        }

        setProducts((current) =>
          append ? [...current, ...res.data] : res.data
        );

        setSkip(nextSkip + res.data.length);
        setTotal(res.meta.total);
      } catch (err) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        setError(
          err instanceof ApiError
            ? "Unable to load products. Please try again."
            : "Unable to load products. Please try again."
        );
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    []
  );

  // Reset and load the first page whenever the search changes.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setSkip(0);
      setTotal(0);
      setProducts([]);

      load(search, 0, false);
    }, 300);

    return () => clearTimeout(timeout);
  }, [search, load]);

  // Load the next page when the user reaches the bottom.
  useEffect(() => {
    const element = loadMoreRef.current;

    if (!element) {
      return;
    }

    const hasMore = products.length < total;

    if (!hasMore || loading || loadingMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          load(search, skip, true);
        }
      },
      {
        rootMargin: "300px",
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [products.length, total, loading, loadingMore, search, skip, load]);

  const hasMore = products.length < total;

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
            <ProductListError
              message={error}
              onRetry={() => load(search, 0, false)}
            />
          </Card>
        )}

        {!loading && !error && products.length === 0 && (
          <Card className="p-0">
            <ProductListEmpty filtered={!!search} />
          </Card>
        )}

        {!loading && !error && products.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div
              ref={loadMoreRef}
              className="flex min-h-16 items-center justify-center"
            >
              {loadingMore && (
                <p className="text-sm text-muted-foreground">
                  Loading more products...
                </p>
              )}

              {!loadingMore && !hasMore && (
                <p className="text-sm text-muted-foreground">
                  All products loaded.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}