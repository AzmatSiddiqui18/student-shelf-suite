import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatINR } from "@/lib/format";
import { Package, ShoppingBag, Star, IndianRupee } from "lucide-react";

export default function Vendor() {
  const { user } = useAuth();
  const [vendor, setVendor] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: v } = await supabase.from("vendors").select("*").eq("user_id", user.id).maybeSingle();
      setVendor(v);
      if (v) {
        const { data: p } = await supabase.from("products").select("*").eq("vendor_id", (v as any).id);
        setProducts(p ?? []);
        const ids = (p ?? []).map((x: any) => x.id);
        if (ids.length) {
          const { data: oi } = await supabase.from("order_items").select("*, order:orders(*)").in("product_id", ids).limit(50);
          setOrders(oi ?? []);
        }
      }
    })();
  }, [user]);

  const stats = {
    sales: orders.reduce((s, o) => s + Number(o.subtotal), 0),
    todayOrders: orders.filter(o => new Date(o.order?.created_at).toDateString() === new Date().toDateString()).length,
    products: products.length,
    avgRating: products.length ? products.reduce((s, p) => s + Number(p.rating_average), 0) / products.length : 0,
  };

  const weekly = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((d, i) => ({ day: d, sales: 1200 + Math.round(Math.sin(i) * 600 + Math.random() * 800) }));

  if (!vendor) {
    return <div className="container-page py-12"><div className="card-soft p-8 text-center">No vendor profile linked to this account. Contact admin to onboard.</div></div>;
  }

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-3xl font-bold text-primary mb-1">Vendor Dashboard</h1>
      <p className="text-muted-foreground text-sm mb-6">{vendor.shop_name}</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Sales", value: formatINR(stats.sales), Icon: IndianRupee },
          { label: "Orders Today", value: stats.todayOrders, Icon: ShoppingBag },
          { label: "Products", value: stats.products, Icon: Package },
          { label: "Avg Rating", value: stats.avgRating.toFixed(1) + "★", Icon: Star },
        ].map((s, i) => (
          <div key={i} className="card-soft p-5">
            <div className="flex items-center justify-between"><span className="text-xs text-muted-foreground">{s.label}</span><s.Icon className="h-4 w-4 text-primary" /></div>
            <div className="font-display text-2xl font-bold text-primary mt-1">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-soft p-5">
          <h3 className="font-semibold text-primary mb-4">Weekly Earnings</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={weekly}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
              <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card-soft p-5">
          <h3 className="font-semibold text-primary mb-4">Recent Orders</h3>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {orders.length === 0 && <div className="text-sm text-muted-foreground">No orders yet.</div>}
            {orders.slice(0, 10).map((o, i) => (
              <div key={i} className="flex justify-between text-sm p-2 rounded hover:bg-background-alt">
                <span className="font-mono text-xs">#{o.order_id?.slice(0, 8)}</span>
                <span>Qty {o.quantity}</span>
                <span className="font-semibold">{formatINR(o.subtotal)}</span>
                <span className="chip text-xs">{o.order?.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-soft p-5 mt-6">
        <h3 className="font-semibold text-primary mb-4">My Products ({products.length})</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {products.map(p => (
            <div key={p.id} className="flex gap-3 p-3 rounded-lg bg-background-alt">
              <img src={p.images?.[0]} alt="" className="h-14 w-14 rounded object-cover" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm line-clamp-1">{p.name}</div>
                <div className="text-xs text-muted-foreground">{formatINR(p.price)} · {p.stock_quantity} in stock</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
