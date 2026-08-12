import { AlertTriangle, PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <Card key={i} className="space-y-3 p-4">
          <Skeleton className="h-36 w-full rounded-md" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </Card>
      ))}
    </div>
  );
}

export function ProductListEmpty({ filtered }: { filtered: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-muted-foreground">
        <PackageSearch className="size-5" />
      </span>
      <div>
        <p className="text-sm font-medium">No products found.</p>
        <p className="text-sm text-muted-foreground">
          {filtered
            ? "Try a different search term."
            : "No products are available right now."}
        </p>
      </div>
    </div>
  );
}

export function ProductListError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <AlertTriangle className="size-6 text-destructive" />
      <div>
        <p className="text-sm font-medium">Unable to load products.</p>
        <p className="text-sm text-muted-foreground">
          {message || "Please try again."}
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
