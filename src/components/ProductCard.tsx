import { Link } from "react-router-dom";
import { Heart, ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/types";
import { discountedPrice, formatINR } from "@/lib/format";
import { StarRating } from "./StarRating";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/hooks/useWishlist";
import { cn } from "@/lib/utils";

export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const { add } = useCart();
  const { toggle, has } = useWishlist();
  const eff = discountedPrice(product.price, product.discount_percent);

  return (
    <div className={cn("card-soft group overflow-hidden flex flex-col", className)}>
      <Link to={`/product/${product.slug}`} className="block relative aspect-square overflow-hidden bg-muted">
        <img
          src={product.images[0] ?? "/placeholder.svg"}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform group-hover:scale-105"
        />
        {product.discount_percent > 0 && (
          <span className="absolute top-2 left-2 gold-badge">{product.discount_percent}% OFF</span>
        )}
        <button
          onClick={(e) => { e.preventDefault(); toggle(product.id); }}
          className="absolute top-2 right-2 h-8 w-8 rounded-full bg-background/90 backdrop-blur flex items-center justify-center hover:bg-background"
          aria-label="Wishlist"
        >
          <Heart className={cn("h-4 w-4", has(product.id) ? "fill-destructive text-destructive" : "text-primary")} />
        </button>
      </Link>
      <div className="p-3 flex-1 flex flex-col gap-1.5">
        {product.category?.name && (
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{product.category.name}</span>
        )}
        <Link to={`/product/${product.slug}`} className="font-medium text-sm leading-snug line-clamp-2 hover:text-primary">
          {product.name}
        </Link>
        {product.vendor?.shop_name && (
          <span className="text-xs text-muted-foreground">by {product.vendor.shop_name}</span>
        )}
        <StarRating value={product.rating_average} count={product.review_count} showValue size={12} />
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-display font-bold text-primary">{formatINR(eff)}</span>
          {product.discount_percent > 0 && (
            <span className="text-xs text-muted-foreground line-through">{formatINR(product.price)}</span>
          )}
        </div>
        <Button
          size="sm"
          className="mt-2 w-full"
          onClick={() => add(product.id, 1)}
          disabled={product.stock_quantity <= 0}
        >
          <ShoppingCart className="h-3.5 w-3.5 mr-1.5" />
          {product.stock_quantity <= 0 ? "Out of stock" : "Add to Cart"}
        </Button>
      </div>
    </div>
  );
}
