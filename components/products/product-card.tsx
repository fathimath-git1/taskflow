import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/types/product";

function formatPrice(price: number): string {
  return price.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
  });
}

export function ProductCard({ product }: { product: Product }) {
  const discountedPrice =
    product.price * (1 - product.discountPercentage / 100);

  return (
    <Card className="flex flex-col overflow-hidden p-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={product.thumbnail}
        alt={product.title}
        className="h-36 w-full bg-secondary object-cover"
        loading="lazy"
      />
      <CardContent className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-medium leading-snug">{product.title}</h3>
          <Badge variant="secondary" className="shrink-0 capitalize">
            {product.category}
          </Badge>
        </div>

        <p className="line-clamp-2 text-xs text-muted-foreground">
          {product.description}
        </p>

        {product.brand && (
          <p className="text-xs text-muted-foreground">{product.brand}</p>
        )}

        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-sm font-medium">
              {formatPrice(discountedPrice)}
            </span>
            {product.discountPercentage > 0 && (
              <span className="font-mono text-xs text-muted-foreground line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        {product.discountPercentage > 0 && (
          <Badge variant="accent" className="w-fit">
            -{product.discountPercentage.toFixed(0)}%
          </Badge>
        )}

        <p className="text-xs text-muted-foreground">
          {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
        </p>
      </CardContent>
    </Card>
  );
}
