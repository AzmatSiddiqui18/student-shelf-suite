import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import type { Product, ProductReview } from "@/lib/types";
import { discountedPrice, formatINR } from "@/lib/format";
import { StarRating } from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/hooks/useWishlist";
import { Heart, Minus, Plus, ShoppingCart, Users, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { format } from "date-fns";

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [also, setAlso] = useState<Product[]>([]);
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const { toggle, has } = useWishlist();

  useEffect(() => {
    (async () => {
      setProduct(null); setImgIdx(0); setQty(1);
      const { data } = await supabase.from("products")
        .select("*, vendor:vendors(*), category:categories(*)")
        .eq("slug", slug).maybeSingle();
      setProduct((data as any) ?? null);
      if (data) {
        const [{ data: revs }, { data: sim }, { data: rand }] = await Promise.all([
          supabase.from("product_reviews").select("*, profile:profiles(full_name, avatar_url)").eq("product_id", (data as any).id).order("created_at", { ascending: false }),
          supabase.from("products").select("*, vendor:vendors(*), category:categories(*)").eq("category_id", (data as any).category_id).neq("id", (data as any).id).limit(6),
          supabase.from("products").select("*, vendor:vendors(*), category:categories(*)").neq("id", (data as any).id).limit(20),
        ]);
        setReviews((revs as any) ?? []);
        setSimilar((sim as any) ?? []);
        setAlso((rand as any ?? []).sort(() => Math.random() - 0.5).slice(0, 4));
      }
    })();
  }, [slug]);

  if (!product) {
    return (
      <div className="container-page py-10">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="aspect-square skeleton rounded-xl" />
          <div className="space-y-3">
            <div className="h-6 w-2/3 skeleton rounded" />
            <div className="h-4 w-1/3 skeleton rounded" />
            <div className="h-10 w-1/2 skeleton rounded" />
            <div className="h-32 w-full skeleton rounded" />
          </div>
        </div>
      </div>
    );
  }

  const eff = discountedPrice(product.price, product.discount_percent);
  const savings = product.price - eff;
  const inStock = product.stock_quantity > 0;

  return (
    <div className="container-page py-6 md:py-10">
      <nav className="text-xs text-muted-foreground mb-4 flex items-center flex-wrap gap-1">
        <Link to="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link to="/shop" className="hover:text-primary">Shop</Link>
        <ChevronRight className="h-3 w-3" />
        {product.category && (<><Link to={`/shop?category=${product.category.slug}`} className="hover:text-primary">{product.category.name}</Link><ChevronRight className="h-3 w-3" /></>)}
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        {/* Gallery */}
        <div>
          <div className="aspect-square rounded-xl bg-muted overflow-hidden border" style={{ borderColor: 'hsl(var(--card-border))' }}>
            <img src={product.images[imgIdx] ?? "/placeholder.svg"} alt={product.name} className="h-full w-full object-cover" />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 mt-3">
              {product.images.map((src, i) => (
                <button key={i} onClick={() => setImgIdx(i)} className={`h-16 w-16 rounded-lg overflow-hidden border-2 ${imgIdx === i ? "border-primary" : "border-transparent"}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-primary leading-tight">{product.name}</h1>
          <div className="mt-2 text-sm text-muted-foreground">
            by <Link to={`/shop?vendor=${product.vendor_id}`} className="text-primary hover:underline">{product.vendor?.shop_name}</Link>
          </div>
          <div className="mt-2"><StarRating value={product.rating_average} count={product.review_count} showValue /></div>

          <div className="mt-5 flex items-end gap-3">
            <span className="font-display text-3xl font-bold text-primary">{formatINR(eff)}</span>
            {product.discount_percent > 0 && (
              <>
                <span className="text-muted-foreground line-through">{formatINR(product.price)}</span>
                <span className="gold-badge">Save {formatINR(savings)}</span>
              </>
            )}
          </div>

          <div className="mt-3">
            <span className={`chip ${inStock ? "text-success" : "text-destructive"}`}>
              {inStock ? `In stock · ${product.stock_quantity} left` : "Out of stock"}
            </span>
          </div>

          {product.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {product.tags.map(t => <span key={t} className="chip bg-secondary">#{t}</span>)}
            </div>
          )}

          <div className="mt-6 flex items-center gap-3">
            <div className="inline-flex items-center border rounded-lg overflow-hidden">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-3 py-2 hover:bg-secondary"><Minus className="h-3 w-3" /></button>
              <span className="px-4 font-medium">{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock_quantity, q + 1))} className="px-3 py-2 hover:bg-secondary"><Plus className="h-3 w-3" /></button>
            </div>
            <button onClick={() => toggle(product.id)} className="h-10 w-10 rounded-lg border flex items-center justify-center hover:bg-secondary" aria-label="Wishlist">
              <Heart className={has(product.id) ? "fill-destructive text-destructive h-4 w-4" : "h-4 w-4 text-primary"} />
            </button>
          </div>

          <div className="mt-4 grid sm:grid-cols-2 gap-3">
            <Button size="lg" disabled={!inStock} onClick={() => add(product.id, qty)}>
              <ShoppingCart className="h-4 w-4 mr-2" /> Add to Cart
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate("/group-orders")}>
              <Users className="h-4 w-4 mr-2" /> Add to Group Order
            </Button>
          </div>

          <p className="mt-6 text-sm text-muted-foreground leading-relaxed">{product.description}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-12">
        <Tabs defaultValue="description">
          <TabsList>
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="specs">Specifications</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="card-soft p-6 mt-4">
            <p className="text-sm leading-relaxed text-foreground/90">{product.long_description ?? product.description}</p>
          </TabsContent>
          <TabsContent value="specs" className="card-soft p-6 mt-4">
            <dl className="grid sm:grid-cols-2 gap-4 text-sm">
              <div><dt className="text-muted-foreground">SKU</dt><dd className="font-medium">{product.sku ?? "—"}</dd></div>
              <div><dt className="text-muted-foreground">Weight</dt><dd className="font-medium">{product.weight_grams ? `${product.weight_grams} g` : "—"}</dd></div>
              <div><dt className="text-muted-foreground">Category</dt><dd className="font-medium">{product.category?.name}</dd></div>
              <div><dt className="text-muted-foreground">Vendor</dt><dd className="font-medium">{product.vendor?.shop_name}</dd></div>
            </dl>
          </TabsContent>
          <TabsContent value="reviews" className="mt-4 space-y-3">
            {reviews.length === 0 && <div className="card-soft p-6 text-sm text-muted-foreground">No reviews yet.</div>}
            {reviews.map(r => (
              <div key={r.id} className="card-soft p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-secondary flex items-center justify-center font-semibold text-primary">{r.profile?.full_name?.[0] ?? "?"}</div>
                    <div>
                      <div className="text-sm font-semibold">{r.profile?.full_name ?? "Anonymous"}</div>
                      <div className="text-xs text-muted-foreground">{format(new Date(r.created_at), "PP")}</div>
                    </div>
                  </div>
                  <StarRating value={r.rating} />
                </div>
                {r.title && <h4 className="mt-3 font-semibold">{r.title}</h4>}
                <p className="mt-1 text-sm text-foreground/85">{r.body}</p>
                {r.is_verified_purchase && <span className="chip mt-3 text-success">✓ Verified purchase</span>}
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </div>

      {/* Similar */}
      {similar.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-xl font-bold text-primary mb-4">Similar Products</h2>
          <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 -mx-2 px-2">
            {similar.map(p => <div key={p.id} className="w-56 shrink-0"><ProductCard product={p} /></div>)}
          </div>
        </section>
      )}

      {also.length > 0 && (
        <section className="mt-10 mb-6">
          <h2 className="font-display text-xl font-bold text-primary mb-4">Customers Also Bought</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {also.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
