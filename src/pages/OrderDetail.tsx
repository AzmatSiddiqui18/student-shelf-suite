import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import type { Order, OrderItem } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { format } from "date-fns";
import { CheckCircle2, Package, Truck, Home as HomeIcon, Clock } from "lucide-react";

const STAGES = [
  { key: "pending", label: "Pending", icon: Clock },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { key: "packed", label: "Packed", icon: Package },
  { key: "out_for_delivery", label: "Out for delivery", icon: Truck },
  { key: "delivered", label: "Delivered", icon: HomeIcon },
];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState<(Order & { items: OrderItem[] }) | null>(null);

  useEffect(() => {
    if (!id) return;
    supabase.from("orders")
      .select("*, delivery_slot:delivery_slots(*), items:order_items(*, product:products(*))")
      .eq("id", id).maybeSingle()
      .then(({ data }) => setOrder((data as any) ?? null));
  }, [id]);

  if (!order) return <div className="container-page py-12"><div className="h-40 skeleton rounded-xl" /></div>;
  const currentIdx = STAGES.findIndex(s => s.key === order.status);

  return (
    <div className="container-page py-8">
      <Link to="/orders" className="text-sm text-muted-foreground hover:text-primary">← All orders</Link>
      <div className="mt-3 flex flex-wrap justify-between gap-4 items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-primary">Order #{order.id.slice(0, 8)}</h1>
          <p className="text-sm text-muted-foreground">Placed on {format(new Date(order.created_at), "PPp")}</p>
        </div>
        <div className="text-right">
          <div className="font-display font-bold text-primary text-2xl">{formatINR(order.total_amount)}</div>
          <div className="text-xs text-muted-foreground capitalize">{order.payment_method.replace("_", " ")} · {order.payment_status}</div>
        </div>
      </div>

      {order.status !== "cancelled" && (
        <div className="card-soft p-6 mt-6">
          <div className="flex justify-between">
            {STAGES.map((s, i) => {
              const Icon = s.icon;
              const done = i <= currentIdx;
              return (
                <div key={s.key} className="flex-1 flex flex-col items-center text-center">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${done ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className={`text-xs mt-2 ${done ? "text-primary font-semibold" : "text-muted-foreground"}`}>{s.label}</div>
                  {i < STAGES.length - 1 && <div className={`h-0.5 w-full mt-5 -mb-5 ${i < currentIdx ? "bg-primary" : "bg-border"}`} style={{ position: "relative", top: "-22px", zIndex: -1 }} />}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_320px] gap-6 mt-6">
        <div className="card-soft p-5">
          <h3 className="font-semibold text-primary mb-3">Items</h3>
          <div className="space-y-3">
            {order.items?.map(it => (
              <div key={it.id} className="flex gap-3 items-center">
                <img src={it.product?.images?.[0]} alt="" className="h-14 w-14 rounded-lg object-cover bg-muted" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm line-clamp-1">{it.product?.name}</div>
                  <div className="text-xs text-muted-foreground">Qty {it.quantity} · {formatINR(it.unit_price)}</div>
                </div>
                <div className="font-semibold">{formatINR(it.subtotal)}</div>
              </div>
            ))}
          </div>
        </div>
        <aside className="card-soft p-5 text-sm space-y-3">
          <div>
            <div className="text-muted-foreground text-xs">Deliver to</div>
            <div className="font-medium">{(order.delivery_address as any)?.name}</div>
            <div className="text-muted-foreground">{(order.delivery_address as any)?.hostel_name}, Room {(order.delivery_address as any)?.room_number}</div>
            <div className="text-muted-foreground">{(order.delivery_address as any)?.phone}</div>
          </div>
          <div>
            <div className="text-muted-foreground text-xs">Slot</div>
            <div className="font-medium">{order.delivery_slot?.label ?? "—"}</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
