import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import type { Order } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { format } from "date-fns";

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-secondary text-muted-foreground",
  confirmed: "bg-primary/10 text-primary",
  packed: "bg-primary/10 text-primary",
  out_for_delivery: "bg-gold/20 text-gold-foreground",
  delivered: "bg-success/15 text-success",
  cancelled: "bg-destructive/15 text-destructive",
};

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false })
      .then(({ data }) => setOrders((data as any) ?? []));
  }, [user]);

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-3xl font-bold text-primary mb-6">My Orders</h1>
      {!orders ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-20 skeleton rounded-xl" />)}</div>
      ) : orders.length === 0 ? (
        <div className="card-soft p-12 text-center">
          <div className="text-5xl mb-3">📦</div>
          <p>No orders yet.</p>
          <Link to="/shop" className="text-primary hover:underline mt-2 inline-block">Start shopping</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(o => (
            <Link key={o.id} to={`/order/${o.id}`} className="card-soft p-5 flex flex-wrap justify-between gap-4 hover:shadow-elev transition">
              <div>
                <div className="font-mono text-xs text-muted-foreground">#{o.id.slice(0, 8)}</div>
                <div className="font-semibold text-primary">{format(new Date(o.created_at), "PP, p")}</div>
                <span className={`chip mt-2 ${STATUS_COLOR[o.status] ?? ""}`}>{o.status.replace("_", " ")}</span>
              </div>
              <div className="text-right">
                <div className="font-display font-bold text-primary text-lg">{formatINR(o.total_amount)}</div>
                <div className="text-xs text-muted-foreground capitalize">{o.payment_method.replace("_", " ")}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
