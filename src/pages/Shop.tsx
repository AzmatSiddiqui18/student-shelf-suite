import { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import type { Product, Category, Vendor } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";
import { ProductSkeleton } from "@/components/ProductSkeleton";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, SlidersHorizontal } from "lucide-react";

type Sort = "featured" | "price_asc" | "price_desc" | "newest" | "rated";

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const vendor = params.get("vendor") ?? "";
  const minP = Number(params.get("minP") ?? 0);
  const maxP = Number(params.get("maxP") ?? 2000);
  const minRating = Number(params.get("rating") ?? 0);
  const minDiscount = Number(params.get("disc") ?? 0);
  const inStockOnly = params.get("stock") === "1";
  const sort = (params.get("sort") as Sort) ?? "featured";

  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(params);
    if (!v) next.delete(k); else next.set(k, v);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    (async () => {
      const [{ data: c }, { data: v }] = await Promise.all([
        supabase.from("categories").select("*").order("display_order"),
        supabase.from("vendors").select("*").order("shop_name"),
      ]);
      setCategories(c ?? []); setVendors(v ?? []);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      setProducts(null);
      let query = supabase.from("products").select("*, vendor:vendors(*), category:categories(*)").eq("is_active", true);
      if (category) {
        const cat = (await supabase.from("categories").select("id").eq("slug", category).maybeSingle()).data;
        if (cat) query = query.eq("category_id", (cat as any).id);
      }
      if (vendor) query = query.eq("vendor_id", vendor);
      if (q) query = query.or(`name.ilike.%${q}%,tags.cs.{${q}}`);
      query = query.gte("price", minP).lte("price", maxP);
      if (minRating) query = query.gte("rating_average", minRating);
      if (minDiscount) query = query.gte("discount_percent", minDiscount);
      if (inStockOnly) query = query.gt("stock_quantity", 0);
      switch (sort) {
        case "price_asc": query = query.order("price", { ascending: true }); break;
        case "price_desc": query = query.order("price", { ascending: false }); break;
        case "newest": query = query.order("created_at", { ascending: false }); break;
        case "rated": query = query.order("rating_average", { ascending: false }); break;
        default: query = query.order("is_featured", { ascending: false }).order("rating_average", { ascending: false });
      }
      const { data } = await query.limit(60);
      setProducts((data as any) ?? []);
    })();
  }, [q, category, vendor, minP, maxP, minRating, minDiscount, inStockOnly, sort]);

  const activeChips = useMemo(() => {
    const chips: { label: string; key: string }[] = [];
    if (category) chips.push({ label: `Category: ${categories.find(c => c.slug === category)?.name ?? category}`, key: "category" });
    if (vendor) chips.push({ label: `Vendor: ${vendors.find(v => v.id === vendor)?.shop_name ?? vendor}`, key: "vendor" });
    if (q) chips.push({ label: `Search: "${q}"`, key: "q" });
    if (minP > 0 || maxP < 2000) chips.push({ label: `₹${minP}–₹${maxP}`, key: "price" });
    if (minRating) chips.push({ label: `${minRating}★ & up`, key: "rating" });
    if (minDiscount) chips.push({ label: `${minDiscount}% off+`, key: "disc" });
    if (inStockOnly) chips.push({ label: "In stock", key: "stock" });
    return chips;
  }, [category, vendor, q, minP, maxP, minRating, minDiscount, inStockOnly, categories, vendors]);

  const clearChip = (key: string) => {
    if (key === "price") { setParam("minP", null); setParam("maxP", null); return; }
    setParam(key, null);
  };

  const FiltersPanel = (
    <aside className="space-y-6 text-sm">
      <div>
        <h4 className="font-semibold mb-2 text-primary">Category</h4>
        <div className="space-y-1.5">
          <button onClick={() => setParam("category", null)} className={`block text-left w-full px-2 py-1 rounded hover:bg-secondary ${!category ? "text-primary font-medium" : "text-muted-foreground"}`}>All</button>
          {categories.map(c => (
            <button key={c.id} onClick={() => setParam("category", c.slug)}
              className={`block text-left w-full px-2 py-1 rounded hover:bg-secondary ${category === c.slug ? "text-primary font-medium bg-secondary" : "text-muted-foreground"}`}>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold mb-2 text-primary">Price (₹{minP} – ₹{maxP})</h4>
        <Slider min={0} max={2000} step={50} value={[minP, maxP]}
          onValueChange={([a, b]) => { setParam("minP", String(a)); setParam("maxP", String(b)); }} />
      </div>

      <div>
        <h4 className="font-semibold mb-2 text-primary">Rating</h4>
        {[4, 3, 2].map(r => (
          <label key={r} className="flex items-center gap-2 py-1 cursor-pointer">
            <Checkbox checked={minRating === r} onCheckedChange={(v) => setParam("rating", v ? String(r) : null)} />
            <span>{r}★ & up</span>
          </label>
        ))}
      </div>

      <div>
        <h4 className="font-semibold mb-2 text-primary">Discount</h4>
        {[10, 20, 30].map(d => (
          <label key={d} className="flex items-center gap-2 py-1 cursor-pointer">
            <Checkbox checked={minDiscount === d} onCheckedChange={(v) => setParam("disc", v ? String(d) : null)} />
            <span>{d}% off or more</span>
          </label>
        ))}
      </div>

      <div>
        <h4 className="font-semibold mb-2 text-primary">Vendor</h4>
        <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
          <button onClick={() => setParam("vendor", null)} className={`block text-left w-full px-2 py-1 rounded hover:bg-secondary ${!vendor ? "text-primary font-medium" : "text-muted-foreground"}`}>All vendors</button>
          {vendors.map(v => (
            <button key={v.id} onClick={() => setParam("vendor", v.id)}
              className={`block text-left w-full px-2 py-1 rounded hover:bg-secondary ${vendor === v.id ? "text-primary font-medium" : "text-muted-foreground"}`}>
              {v.shop_name}
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <Checkbox checked={inStockOnly} onCheckedChange={(v) => setParam("stock", v ? "1" : null)} />
        <span>In stock only</span>
      </label>

      <Button variant="outline" className="w-full" onClick={() => setParams({})}>Reset all</Button>
    </aside>
  );

  return (
    <div className="container-page py-8">
      <div className="flex items-center justify-between mb-4 gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary">Shop</h1>
          <p className="text-sm text-muted-foreground">Everything you need, delivered to your hostel.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setFiltersOpen(true)}>
            <SlidersHorizontal className="h-4 w-4 mr-1.5" /> Filters
          </Button>
          <Select value={sort} onValueChange={(v) => setParam("sort", v)}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Featured</SelectItem>
              <SelectItem value="price_asc">Price: Low → High</SelectItem>
              <SelectItem value="price_desc">Price: High → Low</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="rated">Most Rated</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] gap-8">
        <div className="hidden lg:block">{FiltersPanel}</div>

        <div>
          {/* Search bar inline */}
          <div className="mb-4">
            <Input value={q} onChange={(e) => setParam("q", e.target.value || null)} placeholder="Search products by name or tag…" />
          </div>

          {activeChips.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {activeChips.map(c => (
                <button key={c.key} onClick={() => clearChip(c.key)} className="chip bg-secondary hover:bg-muted">
                  {c.label} <X className="h-3 w-3" />
                </button>
              ))}
            </div>
          )}

          {!products ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 9 }).map((_, i) => <ProductSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="card-soft p-12 text-center">
              <div className="text-5xl mb-3">🔍</div>
              <h3 className="font-display text-xl font-bold text-primary">No products match your filters</h3>
              <p className="text-sm text-muted-foreground mt-1">Try widening your search or clear some filters.</p>
              <Button className="mt-4" onClick={() => setParams({})}>Reset filters</Button>
            </div>
          ) : (
            <>
              <div className="text-sm text-muted-foreground mb-3">Showing {products.length} products</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile filters drawer */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-foreground/40" onClick={() => setFiltersOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-80 max-w-[90vw] bg-background overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Filters</h3>
              <button onClick={() => setFiltersOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            {FiltersPanel}
          </div>
        </div>
      )}
    </div>
  );
}
