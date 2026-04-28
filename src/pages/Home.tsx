import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import type { Product, Category, Vendor } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";
import { ProductSkeleton } from "@/components/ProductSkeleton";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, Users, Sparkles, Truck, ShieldCheck } from "lucide-react";
import { StarRating } from "@/components/StarRating";

const FlashCountdown = () => {
  const [secs, setSecs] = useState(3 * 60 * 60);
  useEffect(() => {
    const i = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(i);
  }, []);
  const h = String(Math.floor(secs / 3600)).padStart(2, "0");
  const m = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return (
    <div className="flex items-center gap-1.5 font-mono text-sm">
      {[h, m, s].map((v, i) => (
        <span key={i} className="px-2 py-1 rounded-md bg-primary text-primary-foreground font-bold">{v}</span>
      ))}
    </div>
  );
};

const TESTIMONIALS = [
  { name: "Aisha R.", hostel: "Aravali Hostel", quote: "Maggi at midnight, delivered in 20 mins. HostelKart literally saved my exam week!", avatar: "https://i.pravatar.cc/100?img=47" },
  { name: "Dev P.", hostel: "Shivalik Hostel", quote: "Group orders cut our delivery cost by 70%. Whole floor uses it now.", avatar: "https://i.pravatar.cc/100?img=12" },
  { name: "Mira S.", hostel: "Nilgiri Hostel", quote: "Stationery before exams, snacks for the all-nighters. One app for everything.", avatar: "https://i.pravatar.cc/100?img=32" },
];

export default function Home() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [deals, setDeals] = useState<Product[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);

  useEffect(() => {
    (async () => {
      const [{ data: feat }, { data: cat }, { data: ven }, { data: dl }] = await Promise.all([
        supabase.from("products").select("*, vendor:vendors(*), category:categories(*)").eq("is_featured", true).limit(8),
        supabase.from("categories").select("*").eq("is_active", true).order("display_order"),
        supabase.from("vendors").select("*").eq("is_verified", true).order("rating_average", { ascending: false }).limit(3),
        supabase.from("products").select("*, vendor:vendors(*), category:categories(*)").gt("discount_percent", 0).order("discount_percent", { ascending: false }).limit(6),
      ]);
      setProducts((feat as any) ?? []);
      setCategories(cat ?? []);
      setVendors(ven ?? []);
      setDeals((dl as any) ?? []);
    })();
  }, []);

  return (
    <div>
      {/* HERO */}
      <section className="bg-hero text-primary-foreground overflow-hidden relative">
        <div className="container-page py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div className="animate-float-up">
            <span className="chip border-gold/40 text-gold mb-5">
              <Sparkles className="h-3 w-3" /> Built for hostel students
            </span>
            <h1 className="font-display font-bold text-4xl md:text-6xl leading-tight mb-5 text-balance">
              Your Campus Store, <br /><span className="text-gold">Delivered to Your Hostel Door</span>
            </h1>
            <p className="text-primary-foreground/80 text-lg mb-8 max-w-xl">
              Snacks at midnight. Stationery before exams. Toiletries on a tight budget.
              Skip the queue at the campus shop — order, split with friends, and we'll deliver to your room.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-gold text-gold-foreground hover:bg-gold/90 hover:text-gold-foreground">
                <Link to="/shop">Shop Now <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                <Link to="/group-orders"><Users className="mr-2 h-4 w-4" /> Start a Group Order</Link>
              </Button>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-4 max-w-md">
              <div><div className="font-display text-2xl font-bold text-gold">30+</div><div className="text-xs text-primary-foreground/70">Products</div></div>
              <div><div className="font-display text-2xl font-bold text-gold">10+</div><div className="text-xs text-primary-foreground/70">Vendors</div></div>
              <div><div className="font-display text-2xl font-bold text-gold">500+</div><div className="text-xs text-primary-foreground/70">Students</div></div>
            </div>
          </div>
          <div className="hidden md:block relative">
            <img
              src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=900"
              alt="Student receiving a delivery"
              className="rounded-2xl shadow-elev object-cover w-full aspect-[4/5]"
            />
            <div className="absolute -bottom-5 -left-5 card-soft p-4 max-w-[200px] bg-card text-card-foreground">
              <div className="flex items-center gap-2 text-sm font-semibold"><Truck className="h-4 w-4 text-primary" /> Delivered</div>
              <div className="text-xs text-muted-foreground mt-1">Aravali Hostel · 18 min ago</div>
            </div>
            <div className="absolute -top-5 -right-5 card-soft p-4 bg-card text-card-foreground">
              <div className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="h-4 w-4 text-success" /> 100% Safe</div>
              <div className="text-xs text-muted-foreground mt-1">Verified vendors</div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES STRIP */}
      <section className="container-page py-10">
        <div className="flex items-end justify-between mb-5">
          <h2 className="font-display text-2xl font-bold text-primary">Shop by Category</h2>
          <Link to="/shop" className="text-sm font-medium text-primary hover:text-gold inline-flex items-center">View all <ArrowRight className="ml-1 h-3 w-3" /></Link>
        </div>
        <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
          {categories.map(c => (
            <Link key={c.id} to={`/shop?category=${c.slug}`}
              className="card-soft hover:shadow-elev transition shrink-0 w-40 p-4 flex flex-col items-center text-center">
              <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center text-2xl mb-2">
                {["📚","🍜","🧴","🔌","👕","💡"][c.display_order - 1] ?? "🛍️"}
              </div>
              <div className="font-medium text-sm text-primary">{c.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="container-page py-10">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-primary">Featured Products</h2>
            <p className="text-sm text-muted-foreground">Hand-picked essentials for your hostel life.</p>
          </div>
          <Link to="/shop" className="text-sm font-medium text-primary hover:text-gold hidden sm:inline-flex items-center">View all <ArrowRight className="ml-1 h-3 w-3" /></Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {!products
            ? Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)
            : products.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* FLASH DEALS */}
      <section className="container-page py-10">
        <div className="card-soft p-6 bg-background-alt">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="gold-badge">⚡ Flash Deals</span>
                <span className="text-sm text-muted-foreground inline-flex items-center"><Clock className="h-3 w-3 mr-1" /> Ends in</span>
                <FlashCountdown />
              </div>
              <h2 className="font-display text-2xl font-bold text-primary mt-2">Today's Offers</h2>
            </div>
          </div>
          <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 -mx-2 px-2">
            {(deals ?? []).map(p => (
              <div key={p.id} className="w-56 shrink-0"><ProductCard product={p} /></div>
            ))}
          </div>
        </div>
      </section>

      {/* GROUP ORDER CTA */}
      <section className="container-page py-10">
        <div className="rounded-2xl bg-primary-dark text-primary-foreground p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-elev">
          <div className="max-w-2xl">
            <span className="chip border-gold/40 text-gold mb-3"><Users className="h-3 w-3" /> Group Orders</span>
            <h3 className="font-display text-2xl md:text-3xl font-bold mb-2 text-gold">Split delivery costs with your hostel friends!</h3>
            <p className="text-primary-foreground/80">Create a group, share the join code, everyone shops on their own — one delivery, one bill, ₹0 delivery fee.</p>
          </div>
          <Button asChild size="lg" className="bg-gold text-gold-foreground hover:bg-gold/90 hover:text-gold-foreground">
            <Link to="/group-orders">Start a Group Order <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
      </section>

      {/* VENDOR SPOTLIGHT */}
      <section className="container-page py-10">
        <h2 className="font-display text-2xl font-bold text-primary mb-5">Trusted Vendors</h2>
        <div className="grid sm:grid-cols-3 gap-5">
          {vendors.map(v => (
            <div key={v.id} className="card-soft p-5 flex items-center gap-4">
              <img src={v.logo_url ?? "/placeholder.svg"} alt={v.shop_name} className="h-14 w-14 rounded-lg object-cover" />
              <div>
                <div className="font-semibold text-primary">{v.shop_name}</div>
                <div className="text-xs text-muted-foreground line-clamp-1">{v.description}</div>
                <div className="mt-1"><StarRating value={v.rating_average} showValue size={12} /></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="container-page py-12">
        <h2 className="font-display text-2xl font-bold text-primary mb-6 text-center">What students say</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="card-soft p-6">
              <p className="text-sm text-foreground/90 leading-relaxed">"{t.quote}"</p>
              <div className="mt-4 flex items-center gap-3">
                <img src={t.avatar} alt={t.name} className="h-10 w-10 rounded-full object-cover" />
                <div>
                  <div className="text-sm font-semibold text-primary">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.hostel}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
